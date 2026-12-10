/**
 * POST /api/unsubscribe – leiratkozás: a sor törlődik (KGFB-nél az ütemezés is).
 * Két forrásból jöhet: a /leiratkozas oldal gombja (JSON {token}), vagy a levelezőprogram
 * egy kattintásos leiratkozása (RFC 8058: POST ?token=…, törzs: „List-Unsubscribe=One-Click”).
 * Mindig sikert ad vissza, ha a token formailag jó – nem árulja el, létezett-e.
 */
import { type ApiDeps, apiHandler } from '../lib/api';
import { fail, ok, parseJson } from '../lib/http';
import { token } from '../lib/validate';
import { scheduleName } from './confirm';

export function makeUnsubscribe(deps: ApiDeps) {
  return apiHandler({ name: 'unsubscribe', perHour: 30 }, deps, async (event, { store, scheduler }) => {
    const t = token(event.queryStringParameters?.['token']) ?? token(parseJson(event)?.['token']);
    if (!t) return fail('invalid');

    const item = await store.getByToken(t);
    if (item) {
      if (item.kind === 'kgfb' && item.status === 'confirmed') await scheduler.delete(scheduleName(item.pk));
      await store.delete(item.pk);
    }
    return ok();
  });
}
