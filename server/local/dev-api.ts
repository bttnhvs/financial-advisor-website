/**
 * Helyi API AWS nélkül (npm run local): ugyanazok a kezelők, mint a Lambdákban, de memóriában tárol,
 * és a leveleket nem küldi el, hanem a konzolra írja. Újraindításkor minden adat elvész.
 *
 * Fejlesztői végpontok (csak helyben léteznek):
 *   GET  /api/_dev/outbox          – az eddig „elküldött” levelek (a megerősítő linkekkel)
 *   GET  /api/_dev/state           – a tárolt feliratkozások és ütemezések
 *   POST /api/_dev/send-reminders  – az ütemezett KGFB-emlékeztetők azonnali kiküldése
 */
import { randomBytes } from 'node:crypto';
import { makeConfirm } from '../handlers/confirm';
import { makeContact } from '../handlers/contact';
import { makeKgfbReminder } from '../handlers/kgfb-reminder';
import { makeKgfbSend } from '../handlers/kgfb-send';
import { makeSubscribe } from '../handlers/subscribe';
import { makeUnsubscribe } from '../handlers/unsubscribe';
import type { ApiDeps } from '../lib/api';
import { configFromEnv } from '../lib/config';
import type { ApiEvent, ApiResult } from '../lib/http';
import type { MailMessage } from '../lib/ports';
import { MemoryLimiter, MemoryMailer, MemoryScheduler, MemoryStore } from './memory';

export interface LocalRequest {
  method: string;
  path: string;
  query: Record<string, string>;
  headers: Record<string, string>;
  body: string;
}

export function createDevApi(siteUrl: string, log: (text: string) => void = console.log) {
  const mailer = new MemoryMailer((m: MailMessage) =>
    log(`\n──── LEVÉL (nem ment ki) ────\nCímzett: ${m.to}\nTárgy:   ${m.subject}\n${m.replyTo ? `Reply-To: ${m.replyTo}\n` : ''}\n${m.text}────────────────────────────\n`),
  );
  const store = new MemoryStore();
  const scheduler = new MemoryScheduler();
  const deps: ApiDeps = {
    config: { ...configFromEnv({}), siteUrl, originSecret: '', forwardTo: 'balazs@pelda.hu' },
    mailer,
    store,
    limiter: new MemoryLimiter(),
    scheduler,
    now: () => new Date(),
    newToken: () => randomBytes(16).toString('base64url'),
  };

  const routes: Record<string, (e: ApiEvent) => Promise<ApiResult>> = {
    '/api/contact': makeContact(deps),
    '/api/subscribe': makeSubscribe(deps),
    '/api/kgfb': makeKgfbReminder(deps),
    '/api/confirm': makeConfirm(deps),
    '/api/unsubscribe': makeUnsubscribe(deps),
  };
  const kgfbSend = makeKgfbSend(deps);
  const json = (statusCode: number, body: unknown): ApiResult => ({
    statusCode,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body, null, 2),
  });

  return async (req: LocalRequest): Promise<ApiResult> => {
    if (req.method === 'GET' && req.path === '/api/_dev/outbox') return json(200, mailer.sent);
    if (req.method === 'GET' && req.path === '/api/_dev/state') {
      return json(200, { subscriptions: [...store.items.values()], schedules: Object.fromEntries(scheduler.schedules) });
    }
    if (req.method === 'POST' && req.path === '/api/_dev/send-reminders') {
      const results = [];
      for (const [name, s] of scheduler.schedules) {
        results.push({ name, ...(await kgfbSend(s.payload)) });
        scheduler.schedules.delete(name); // élesben: ActionAfterCompletion = DELETE
      }
      return json(200, results);
    }

    const handler = routes[req.path];
    if (!handler || req.method !== 'POST') return json(404, { ok: false, error: 'not-found' });
    const event = {
      version: '2.0',
      rawPath: req.path,
      queryStringParameters: req.query,
      headers: { ...req.headers, 'cloudfront-viewer-address': '127.0.0.1:0' },
      body: req.body,
      isBase64Encoded: false,
      requestContext: { http: { method: req.method, sourceIp: '127.0.0.1' } },
    } as unknown as ApiEvent;
    return handler(event);
  };
}
