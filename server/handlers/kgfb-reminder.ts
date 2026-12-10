/**
 * POST /api/kgfb – KGFB-emlékeztető kérése. A dátumokat a szerver a kezdő dátumból maga számolja.
 * Megerősítésig „pending” (7 nap után törlődik); a megerősítés (confirm) után ütemezi az EventBridge Scheduler.
 */
import { type ApiDeps, apiHandler } from '../lib/api';
import { CONSENT_VERSION, PENDING_DAYS } from '../lib/config';
import { kgfbDates } from '../lib/dates';
import { kgfbConfirmMail } from '../lib/emails';
import { fail, ok, parseJson } from '../lib/http';
import type { KgfbSubscription } from '../lib/ports';
import { email, isBot, isoDate, text } from '../lib/validate';

export function makeKgfbReminder(deps: ApiDeps) {
  return apiHandler({ name: 'kgfb-reminder', perHour: 5 }, deps, async (event, { config, mailer, store, now, newToken }) => {
    const body = parseJson(event);
    if (!body) return fail('invalid');
    if (isBot(body)) return ok();

    const name = text(body['name'], 100);
    const address = email(body['email']);
    const start = isoDate(body['start']);
    const created = now();
    const dates = start ? kgfbDates(start, created) : null;
    if (!name || !address || !dates || body['consent'] !== true) return fail('invalid');

    const id = newToken();
    const item: KgfbSubscription = {
      kind: 'kgfb',
      pk: `kgfb#${id}`,
      token: newToken(),
      email: address,
      name,
      ...dates,
      status: 'pending',
      createdAt: created.toISOString(),
      consentVersion: CONSENT_VERSION,
      ttl: Math.floor(created.getTime() / 1000) + PENDING_DAYS * 86_400,
    };
    await store.put(item);
    await mailer.send(kgfbConfirmMail(item, config.siteUrl));
    return ok({ remindOn: dates.remindOn });
  });
}
