/** POST /api/subscribe – hírlevél-feliratkozás, double opt-in: megerősítésig „pending”, 7 nap után törlődik. */
import { type ApiDeps, apiHandler } from '../lib/api';
import { CONSENT_VERSION, PENDING_DAYS } from '../lib/config';
import { newsletterConfirmMail } from '../lib/emails';
import { fail, ok, parseJson } from '../lib/http';
import { email, isBot } from '../lib/validate';

export function makeSubscribe(deps: ApiDeps) {
  return apiHandler({ name: 'subscribe', perHour: 5 }, deps, async (event, { config, mailer, store, now, newToken }) => {
    const body = parseJson(event);
    if (!body) return fail('invalid');
    if (isBot(body)) return ok();

    const address = email(body['email']);
    if (!address || body['consent'] !== true) return fail('invalid');

    const pk = `newsletter#${address}`;
    // Ha már megerősítette, nem küldünk újabb levelet – és a válasz sem árulja el, hogy a cím szerepel-e.
    if ((await store.get(pk))?.status === 'confirmed') return ok();

    const created = now();
    const token = newToken();
    await store.put({
      kind: 'newsletter',
      pk,
      token,
      email: address,
      status: 'pending',
      createdAt: created.toISOString(),
      consentVersion: CONSENT_VERSION,
      ttl: Math.floor(created.getTime() / 1000) + PENDING_DAYS * 86_400,
    });
    await mailer.send(newsletterConfirmMail(address, config.siteUrl, token));
    return ok();
  });
}
