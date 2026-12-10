/**
 * SES receiving → S3 → ez a Lambda: az info@ címre érkezett levelet továbbítja Balázs Gmailjére, majd törli az S3-ból.
 *
 * Idegen domain nevében nem küldhetünk (DMARC), ezért a From a saját továbbító címünk lesz,
 * az eredeti feladó a Reply-To-ba kerül – a Gmailben a „Válasz” így az eredeti feladónak megy.
 */
import type { S3Event } from 'aws-lambda';
import { logError } from '../lib/api';
import type { Config } from '../lib/config';
import type { Mailer, RawMailStore } from '../lib/ports';

export interface MailForwardDeps {
  config: Config;
  mailer: Mailer;
  raw: RawMailStore;
}

/** Ezeket a fejléceket eldobjuk: a mi küldésünkre már nem igazak, vagy a SES elutasítaná őket. */
const DROP = new Set(['return-path', 'sender', 'dkim-signature', 'domainkey-signature', 'message-id', 'bcc', 'errors-to']);

interface HeaderLine {
  name: string;
  /** A teljes (esetleg több soros) fejléc, sorvégjel nélkül. */
  raw: string;
}

function splitMessage(message: string): { headers: HeaderLine[]; body: string; eol: string } {
  const eol = message.includes('\r\n') ? '\r\n' : '\n';
  const sep = message.indexOf(eol + eol);
  const head = sep === -1 ? message : message.slice(0, sep);
  const body = sep === -1 ? '' : message.slice(sep + eol.length * 2);
  const headers: HeaderLine[] = [];
  for (const line of head.split(eol)) {
    if (/^[ \t]/.test(line) && headers.length) headers[headers.length - 1].raw += eol + line;
    else headers.push({ name: line.slice(0, line.indexOf(':')).trim().toLowerCase(), raw: line });
  }
  return { headers, body, eol };
}

function value(h: HeaderLine): string {
  return h.raw.slice(h.raw.indexOf(':') + 1).replace(/\r?\n[ \t]+/g, ' ').trim();
}

/** „Kovács Anna <anna@pelda.hu>” → „anna@pelda.hu” */
export function addressOf(from: string): string | null {
  const m = /<([^<>\s]+@[^<>\s]+)>/.exec(from) ?? /([^\s<>"]+@[^\s<>"]+)/.exec(from);
  return m ? m[1] : null;
}

export interface RewriteResult {
  raw: string;
  /** A SES vírusszűrője szerint fertőzött: nem továbbítjuk. */
  virus: boolean;
}

export function rewriteForForward(message: string, forwardFrom: string): RewriteResult {
  const { headers, body, eol } = splitMessage(message);
  const find = (name: string) => headers.find((h) => h.name === name);

  const virus = find('x-ses-virus-verdict') ? value(find('x-ses-virus-verdict')!) === 'FAIL' : false;
  const spam = find('x-ses-spam-verdict') ? value(find('x-ses-spam-verdict')!) === 'FAIL' : false;
  const originalFrom = find('from') ? value(find('from')!) : '';
  const sender = addressOf(originalFrom) ?? 'ismeretlen feladó';

  const out: string[] = [];
  for (const h of headers) {
    if (DROP.has(h.name) || h.name === 'from') continue;
    if (h.name === 'subject' && spam) {
      out.push(`Subject: [SPAM?] ${value(h)}`);
      continue;
    }
    out.push(h.raw);
  }
  out.unshift(`From: "${sender.replace(/["\\]/g, '')} (info@)" <${forwardFrom}>`);
  if (!find('reply-to') && originalFrom) out.push(`Reply-To: ${originalFrom}`);
  if (!find('subject')) out.push(spam ? 'Subject: [SPAM?]' : 'Subject: (nincs tárgy)');

  return { raw: out.join(eol) + eol + eol + body, virus };
}

export function makeMailForward({ config, mailer, raw }: MailForwardDeps) {
  return async (event: S3Event): Promise<void> => {
    for (const record of event.Records ?? []) {
      const bucket = record.s3.bucket.name;
      const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, ' '));
      try {
        const bytes = await raw.get(bucket, key);
        // latin1: bájtonként oda-vissza alakítható, így a törzs (bármilyen kódolású) érintetlen marad.
        const { raw: rewritten, virus } = rewriteForForward(Buffer.from(bytes).toString('latin1'), config.forwardFrom);
        if (!virus) await mailer.sendRaw(config.forwardTo, Buffer.from(rewritten, 'latin1'));
        await raw.delete(bucket, key);
      } catch (error) {
        logError('mail-forward', error);
        throw error; // a levél az S3-ban marad (7 napig), újrapróbálható
      }
    }
  };
}
