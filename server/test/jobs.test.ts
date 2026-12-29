import { describe, expect, it, vi } from 'vitest';
import { makeKgfbSend } from '../handlers/kgfb-send';
import { addressOf, makeMailForward, rewriteForForward } from '../handlers/mail-forward';
import { makeNewsletterSend } from '../handlers/newsletter-send';
import type { KgfbSubscription, NewsletterSubscription } from '../lib/ports';
import { config, FakeMailer, FakeStore } from './fakes';

const kgfb: KgfbSubscription = {
  kind: 'kgfb',
  pk: 'kgfb#abc',
  token: 'token-0000000000000000001',
  email: 'anna@pelda.hu',
  name: 'Kovács Anna',
  start: '2024-03-14',
  anniversary: '2027-03-14',
  deadline: '2027-02-11',
  remindOn: '2027-01-28',
  status: 'confirmed',
  createdAt: '2026-12-10T10:00:00.000Z',
  confirmedAt: '2026-12-10T10:05:00.000Z',
  consentVersion: '2026-12-10',
};

describe('kgfb-send', () => {
  it('elküldi az emlékeztetőt, majd törli az adatot', async () => {
    const store = new FakeStore();
    const mailer = new FakeMailer();
    await store.put(kgfb);
    expect(await makeKgfbSend({ config, mailer, store })({ pk: 'kgfb#abc' })).toEqual({ sent: true });
    expect(mailer.sent[0].subject).toBe('Közeleg a kötelező biztosítása évfordulója (2027. március 14.)');
    expect(mailer.sent[0].text).toContain('be kell érkeznie a biztosítóhoz: 2027. február 11.');
    expect(mailer.sent[0].text).toContain('https://babarczibalazs.hu/kapcsolat?erdeklodes=auto');
    expect(store.items.size).toBe(0);
  });

  it('nem küld, ha közben leiratkozott vagy nincs megerősítve', async () => {
    const store = new FakeStore();
    const mailer = new FakeMailer();
    const send = makeKgfbSend({ config, mailer, store });
    expect(await send({ pk: 'kgfb#abc' })).toEqual({ sent: false });
    await store.put({ ...kgfb, status: 'pending' });
    expect(await send({ pk: 'kgfb#abc' })).toEqual({ sent: false });
    expect(await send({ pk: 'newsletter#x' })).toEqual({ sent: false });
    expect(mailer.sent).toHaveLength(0);
  });
});

describe('newsletter-send', () => {
  const sub = (email: string, status: 'pending' | 'confirmed' = 'confirmed'): NewsletterSubscription => ({
    kind: 'newsletter',
    pk: `newsletter#${email}`,
    token: `tok-${email.replace(/\W/g, '')}-0000000000000`,
    email,
    status,
    createdAt: '2026-12-10T10:00:00.000Z',
    consentVersion: '2026-12-10',
  });

  async function setup() {
    const store = new FakeStore();
    const mailer = new FakeMailer();
    for (const s of [sub('a@pelda.hu'), sub('b@pelda.hu'), sub('c@pelda.hu', 'pending')]) await store.put(s);
    return { store, mailer, send: makeNewsletterSend({ config, mailer, store }) };
  }

  it('send: true nélkül csak számol', async () => {
    const { mailer, send } = await setup();
    expect(await send({ subject: 'Tárgy', text: 'Szöveg' })).toEqual({ recipients: 2, sent: 0, failed: 0 });
    expect(mailer.sent).toHaveLength(0);
  });

  it('próbalevél egy címre', async () => {
    const { mailer, send } = await setup();
    await send({ subject: 'Tárgy', text: 'Szöveg', testTo: 'teszt@pelda.hu' });
    expect(mailer.sent.map((m) => [m.to, m.subject])).toEqual([['teszt@pelda.hu', '[PRÓBA] Tárgy']]);
  });

  it('csak a megerősítetteknek küld, leiratkozó linkkel és fejléccel; egy hiba nem állítja meg', async () => {
    const { mailer, send } = await setup();
    mailer.failFor.add('a@pelda.hu');
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await send({ subject: 'Tárgy', text: 'Szöveg', send: true })).toEqual({ recipients: 2, sent: 1, failed: 1 });
    log.mockRestore();
    const [mail] = mailer.sent;
    expect(mail.to).toBe('b@pelda.hu');
    expect(mail.text).toContain('https://babarczibalazs.hu/leiratkozas?token=tok-bpeldahu-0000000000000');
    expect(mail.headers).toEqual({
      'List-Unsubscribe': '<https://babarczibalazs.hu/api/unsubscribe?token=tok-bpeldahu-0000000000000>',
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    });
  });

  it('tárgy és szöveg nélkül hibát dob', async () => {
    const { send } = await setup();
    await expect(send({ subject: '', text: 'x' })).rejects.toThrow();
  });
});

describe('mail-forward', () => {
  const message = [
    'Return-Path: <anna@pelda.hu>',
    'DKIM-Signature: v=1; a=rsa-sha256; d=pelda.hu;',
    '\tb=abc',
    'From: =?UTF-8?Q?Kov=C3=A1cs_Anna?= <anna@pelda.hu>',
    'To: info@babarczibalazs.hu',
    'Subject: =?UTF-8?Q?K=C3=A9rd=C3=A9s?=',
    'Message-ID: <123@pelda.hu>',
    'X-SES-Spam-Verdict: PASS',
    'X-SES-Virus-Verdict: PASS',
    'Content-Type: text/plain; charset=UTF-8',
    '',
    'Üzenet törzse\r\n\r\nmásodik bekezdés',
  ].join('\r\n');

  it('saját feladóval továbbít, az eredeti feladó a Reply-To-ba kerül, a törzs érintetlen', () => {
    const latin1 = Buffer.from(message, 'utf8').toString('latin1');
    const { raw, virus } = rewriteForForward(latin1, 'tovabbitas@babarczibalazs.hu');
    const out = Buffer.from(raw, 'latin1').toString('utf8');
    expect(virus).toBe(false);
    expect(out.startsWith('From: "anna@pelda.hu (info@)" <tovabbitas@babarczibalazs.hu>\r\n')).toBe(true);
    expect(out).toContain('Reply-To: =?UTF-8?Q?Kov=C3=A1cs_Anna?= <anna@pelda.hu>');
    expect(out).not.toMatch(/DKIM-Signature|Return-Path|Message-ID|\tb=abc/);
    expect(out).toContain('Subject: =?UTF-8?Q?K=C3=A9rd=C3=A9s?=');
    expect(out.endsWith('\r\n\r\nÜzenet törzse\r\n\r\nmásodik bekezdés')).toBe(true);
  });

  it('spamgyanús levél tárgyát megjelöli, vírusosat nem továbbít', () => {
    const spam = rewriteForForward(message.replace('Spam-Verdict: PASS', 'Spam-Verdict: FAIL'), 'f@x.hu');
    expect(spam.raw).toContain('Subject: [SPAM?] =?UTF-8?Q?K=C3=A9rd=C3=A9s?=');
    expect(rewriteForForward(message.replace('Virus-Verdict: PASS', 'Virus-Verdict: FAIL'), 'f@x.hu').virus).toBe(true);
  });

  it('feladó címének kinyerése', () => {
    expect(addressOf('"Anna" <anna@pelda.hu>')).toBe('anna@pelda.hu');
    expect(addressOf('anna@pelda.hu')).toBe('anna@pelda.hu');
    expect(addressOf('valami')).toBeNull();
  });

  it('S3-ból olvas, Gmailre küld, utána töröl', async () => {
    const mailer = new FakeMailer();
    const objects = new Map([['bejovo/a+b', Buffer.from(message, 'utf8')]]);
    const raw = {
      get: async (_: string, key: string) => objects.get(key)!,
      delete: async (_: string, key: string) => void objects.delete(key),
    };
    await makeMailForward({ config, mailer, raw })({
      Records: [{ s3: { bucket: { name: 'b' }, object: { key: 'bejovo/a%2Bb' } } }],
    } as never);
    expect(mailer.raw[0].to).toBe('balazs@gmail.example');
    expect(objects.size).toBe(0);
  });
});
