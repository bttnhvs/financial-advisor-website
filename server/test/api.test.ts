import { describe, expect, it, vi } from 'vitest';
import { makeConfirm, reminderTime } from '../handlers/confirm';
import { makeContact } from '../handlers/contact';
import { makeKgfbReminder } from '../handlers/kgfb-reminder';
import { makeSubscribe } from '../handlers/subscribe';
import { makeUnsubscribe } from '../handlers/unsubscribe';
import { encodeFrom } from '../lib/aws';
import { hashIp, viewerIp } from '../lib/http';
import type { KgfbSubscription } from '../lib/ports';
import { event, makeDeps, parse } from './fakes';

const contactBody = {
  name: 'Kovács Anna',
  phone: '+36 30 123 4567',
  email: 'Anna@Pelda.hu',
  interest: 'Lakásbiztosítás',
  message: 'Helló, Kovács Anna vagyok,\nérdekelne egy lakásbiztosítás.',
  consent: true,
  website: '',
};

describe('közös API-keret', () => {
  it('elutasítja a CloudFront megkerülését (rossz titkos fejléc)', async () => {
    const deps = makeDeps();
    const res = parse(await makeContact(deps)(event(contactBody, { secret: 'rossz' })));
    expect(res.status).toBe(401);
    expect(deps.mailer.sent).toHaveLength(0);
  });

  it('IP-nként limitál, hash-elt kulccsal', async () => {
    const deps = makeDeps();
    const contact = makeContact(deps);
    for (let i = 0; i < 5; i++) expect(parse(await contact(event(contactBody))).status).toBe(200);
    expect(parse(await contact(event(contactBody))).status).toBe(429);
    expect(parse(await contact(event(contactBody, { ip: '203.0.113.5' }))).status).toBe(200);
    expect([...deps.limiter.counts.keys()].join()).not.toContain('198.51.100.10');
  });

  it('a hibát személyes adat nélkül naplózza', async () => {
    const deps = makeDeps();
    deps.mailer.failFor.add('info@babarczibalazs.hu');
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = parse(await makeContact(deps)(event(contactBody)));
    expect(res.status).toBe(500);
    expect(log).toHaveBeenCalledOnce();
    expect(String(log.mock.calls[0][0])).not.toContain('@');
    log.mockRestore();
  });

  it('a látogató IP-jét a CloudFront-Viewer-Address fejlécből veszi (IPv4 és IPv6)', () => {
    expect(viewerIp(event({}, { ip: '198.51.100.10' }))).toBe('198.51.100.10');
    expect(viewerIp(event({}, { ip: '2001:db8::1' }))).toBe('2001:db8::1');
    expect(hashIp('198.51.100.10', 'a')).not.toBe(hashIp('198.51.100.10', 'b'));
  });
});

it('a feladó ékezetes nevét MIME encoded-wordként kódolja', () => {
  expect(encodeFrom('Babarczi Balázs <weboldal@babarczibalazs.hu>')).toBe(
    `=?UTF-8?B?${Buffer.from('Babarczi Balázs').toString('base64')}?= <weboldal@babarczibalazs.hu>`,
  );
  expect(encodeFrom('tovabbitas@babarczibalazs.hu')).toBe('tovabbitas@babarczibalazs.hu');
});

describe('contact', () => {
  it('levelet küld az info@ címre, Reply-To a látogató', async () => {
    const deps = makeDeps();
    expect(parse(await makeContact(deps)(event(contactBody))).body).toEqual({ ok: true });
    const [mail] = deps.mailer.sent;
    expect(mail.to).toBe('info@babarczibalazs.hu');
    expect(mail.replyTo).toBe('anna@pelda.hu');
    expect(mail.subject).toBe('Visszahívás-kérés: Lakásbiztosítás – Kovács Anna');
    expect(mail.text).toContain('+36 30 123 4567');
    expect(mail.text).toContain('érdekelne egy lakásbiztosítás');
    expect(deps.store.items.size).toBe(0); // nem tárol
  });

  it('terület nélkül is értelmes a tárgy', async () => {
    const deps = makeDeps();
    await makeContact(deps)(event({ ...contactBody, interest: '' }));
    expect(deps.mailer.sent[0].subject).toBe('Visszahívás-kérés – Kovács Anna');
    expect(deps.mailer.sent[0].text).toContain('(nem választott)');
  });

  it('e-mail nélkül is működik', async () => {
    const deps = makeDeps();
    await makeContact(deps)(event({ ...contactBody, email: '' }));
    expect(deps.mailer.sent[0].replyTo).toBeUndefined();
  });

  it.each([
    ['hozzájárulás nélkül', { consent: false }],
    ['név nélkül', { name: ' ' }],
    ['rossz telefonszámmal', { phone: 'hívj fel' }],
    ['rossz e-maillel', { email: 'nem-email' }],
    ['fejléc-befecskendezéssel a névben', { name: 'Anna\r\nBcc: x@y.hu' }],
    ['túl hosszú üzenettel', { message: 'x'.repeat(2001) }],
  ])('400 %s', async (_, patch) => {
    const deps = makeDeps();
    expect(parse(await makeContact(deps)(event({ ...contactBody, ...patch }))).status).toBe(400);
    expect(deps.mailer.sent).toHaveLength(0);
  });

  it('400 hibás JSON-ra', async () => {
    expect(parse(await makeContact(makeDeps())(event('{nem json'))).status).toBe(400);
  });

  it('a csapdamezőt kitöltő robotnak sikert mutat, de nem küld', async () => {
    const deps = makeDeps();
    expect(parse(await makeContact(deps)(event({ ...contactBody, website: 'spam.example' }))).status).toBe(200);
    expect(deps.mailer.sent).toHaveLength(0);
  });
});

describe('hírlevél: subscribe → confirm → unsubscribe', () => {
  it('teljes folyamat, a hozzájárulás bizonyítékával', async () => {
    const deps = makeDeps();
    await makeSubscribe(deps)(event({ email: 'Anna@Pelda.hu', consent: true }));
    const pending = await deps.store.get('newsletter#anna@pelda.hu');
    expect(pending).toMatchObject({ status: 'pending', consentVersion: expect.any(String) });
    expect(pending!.ttl).toBe(Math.floor(deps.now().getTime() / 1000) + 7 * 86_400);

    const mail = deps.mailer.sent[0];
    expect(mail.subject).toBe('Kérjük, erősítse meg a feliratkozását');
    expect(mail.text).toContain(`https://babarczibalazs.hu/megerosites?token=${pending!.token}`);

    const confirmed = parse(await makeConfirm(deps)(event({ token: pending!.token })));
    expect(confirmed.body).toEqual({ ok: true, kind: 'newsletter' });
    const item = await deps.store.get('newsletter#anna@pelda.hu');
    expect(item).toMatchObject({ status: 'confirmed', confirmedAt: '2026-12-10T10:00:00.000Z' });
    expect(item!.ttl).toBeUndefined();

    expect(parse(await makeUnsubscribe(deps)(event({ token: pending!.token }))).body).toEqual({ ok: true });
    expect(deps.store.items.size).toBe(0);
  });

  it('megerősített címre nem küld újra levelet', async () => {
    const deps = makeDeps();
    const subscribe = makeSubscribe(deps);
    await subscribe(event({ email: 'anna@pelda.hu', consent: true }));
    await makeConfirm(deps)(event({ token: deps.mailer.sent[0].text.match(/token=(\S+)/)![1] }));
    await subscribe(event({ email: 'anna@pelda.hu', consent: true }));
    expect(deps.mailer.sent).toHaveLength(1);
  });

  it('hozzájárulás nélkül 400', async () => {
    expect(parse(await makeSubscribe(makeDeps())(event({ email: 'anna@pelda.hu' }))).status).toBe(400);
  });

  it('ismeretlen tokenre a confirm 404, az unsubscribe mégis ok', async () => {
    const deps = makeDeps();
    const token = 'ismeretlen-token-0000000';
    expect(parse(await makeConfirm(deps)(event({ token }))).status).toBe(404);
    expect(parse(await makeUnsubscribe(deps)(event({ token }))).status).toBe(200);
  });

  it('egy kattintásos leiratkozás: token a query-ben, törzs űrlap-kódolású', async () => {
    const deps = makeDeps();
    await makeSubscribe(deps)(event({ email: 'anna@pelda.hu', consent: true }));
    const { token } = (await deps.store.get('newsletter#anna@pelda.hu'))!;
    const res = await makeUnsubscribe(deps)(event('List-Unsubscribe=One-Click', { query: { token } }));
    expect(parse(res).status).toBe(200);
    expect(deps.store.items.size).toBe(0);
  });
});

describe('KGFB: kgfb → confirm → ütemezés', () => {
  const body = { name: 'Kovács Anna', email: 'anna@pelda.hu', start: '2024-03-14', consent: true };

  it('a dátumokat a szerver számolja (a kliens értékeit figyelmen kívül hagyja)', async () => {
    const deps = makeDeps();
    const res = parse(await makeKgfbReminder(deps)(event({ ...body, anniversary: '2099-01-01' })));
    expect(res.body).toEqual({ ok: true, remindOn: '2027-01-28' });
    const [item] = [...deps.store.items.values()] as KgfbSubscription[];
    expect(item).toMatchObject({
      kind: 'kgfb',
      status: 'pending',
      anniversary: '2027-03-14',
      deadline: '2027-02-11',
      remindOn: '2027-01-28',
    });
    expect(deps.mailer.sent[0].text).toContain('2027. február 11.');
    expect(deps.mailer.sent[0].text).toContain(`/leiratkozas?token=${item.token}`); // egyszerű lemondás
    expect(deps.scheduler.schedules.size).toBe(0); // megerősítésig nincs ütemezés
  });

  it('megerősítéskor ütemez az emlékeztető napján 8:00-ra, budapesti idő szerint', async () => {
    const deps = makeDeps();
    await makeKgfbReminder(deps)(event(body));
    const [item] = [...deps.store.items.values()];
    expect(parse(await makeConfirm(deps)(event({ token: item.token }))).body).toEqual({
      ok: true,
      kind: 'kgfb',
      remindOn: '2027-01-28',
    });
    const [[name, schedule]] = [...deps.scheduler.schedules];
    expect(name).toBe(item.pk.replace('#', '-'));
    expect(schedule).toEqual({ at: { local: '2027-01-28T08:00:00', timeZone: 'Europe/Budapest' }, payload: { pk: item.pk } });

    // Leiratkozáskor az ütemezés is törlődik.
    await makeUnsubscribe(deps)(event({ token: item.token }));
    expect(deps.scheduler.schedules.size).toBe(0);
    expect(deps.store.items.size).toBe(0);
  });

  it('ha az emlékeztető napja ma van, 2 perc múlva megy ki', () => {
    expect(reminderTime('2026-12-10', new Date('2026-12-10T10:00:00Z'))).toEqual({
      local: '2026-12-10T10:02:00',
      timeZone: 'UTC',
    });
    // Budapesten már 11-e van (UTC 23:30 = 00:30 helyi idő).
    expect(reminderTime('2026-12-11', new Date('2026-12-10T23:30:00Z')).timeZone).toBe('UTC');
  });

  it.each([
    ['hiányzó név', { name: '' }],
    ['nem létező dátum', { start: '2024-02-30' }],
    ['hozzájárulás nélkül', { consent: undefined }],
  ])('400: %s', async (_, patch) => {
    expect(parse(await makeKgfbReminder(makeDeps())(event({ ...body, ...patch }))).status).toBe(400);
  });
});
