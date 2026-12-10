/**
 * POST /api/confirm {token} – a megerősítő link oldala (/megerosites) hívja gombnyomásra.
 * (Nem GET-re fut, mert a levelezők linkellenőrzői megnyitják a linkeket, és „megerősítenék” helyettük.)
 * Hírlevél: status = confirmed. KGFB: ezen felül ütemezi az emlékeztetőt.
 */
import { type ApiDeps, apiHandler } from '../lib/api';
import { REMINDER_HOUR } from '../lib/config';
import { todayInBudapest } from '../lib/dates';
import { fail, ok, parseJson } from '../lib/http';
import type { KgfbSubscription, ScheduleTime } from '../lib/ports';
import { token } from '../lib/validate';

export function scheduleName(pk: string): string {
  return pk.replace('#', '-');
}

/** Az emlékeztető napján reggel 8-kor; ha ez már nincs a jövőben, 2 perc múlva. */
export function reminderTime(remindOn: string, now: Date): ScheduleTime {
  const morning = `${remindOn}T${REMINDER_HOUR}`;
  if (remindOn > todayInBudapest(now)) return { local: morning, timeZone: 'Europe/Budapest' };
  const soon = new Date(now.getTime() + 2 * 60_000);
  return { local: soon.toISOString().slice(0, 19), timeZone: 'UTC' };
}

export function makeConfirm(deps: ApiDeps) {
  return apiHandler({ name: 'confirm', perHour: 30 }, deps, async (event, { store, scheduler, now }) => {
    const t = token(parseJson(event)?.['token']);
    if (!t) return fail('invalid');

    const item = await store.getByToken(t);
    if (!item) return fail('not-found'); // lejárt (7 nap) vagy már leiratkozott
    if (item.status === 'confirmed') return ok({ kind: item.kind });

    if (item.kind === 'kgfb') {
      await scheduler.create(scheduleName(item.pk), reminderTime(item.remindOn, now()), { pk: item.pk });
    }
    await store.confirm(item.pk, now().toISOString());
    return ok({ kind: item.kind, ...(item.kind === 'kgfb' ? { remindOn: (item as KgfbSubscription).remindOn } : {}) });
  });
}
