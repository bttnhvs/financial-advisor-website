/**
 * Az EventBridge Scheduler hívja az emlékeztető napján ({ pk }). Elküldi a levelet, majd törli a sort.
 * Az ütemezés magától törlődik (ActionAfterCompletion: DELETE).
 */
import { logError } from '../lib/api';
import type { Config } from '../lib/config';
import { kgfbReminderMail } from '../lib/emails';
import type { Mailer, SubscriptionStore } from '../lib/ports';

export interface KgfbSendDeps {
  config: Config;
  mailer: Mailer;
  store: SubscriptionStore;
}

export function makeKgfbSend({ config, mailer, store }: KgfbSendDeps) {
  return async (event: { pk?: unknown }): Promise<{ sent: boolean }> => {
    const pk = typeof event?.pk === 'string' && event.pk.startsWith('kgfb#') ? event.pk : null;
    if (!pk) return { sent: false };
    try {
      const item = await store.get(pk);
      // Közben leiratkozott, vagy már kiment (újrapróbálkozáskor): nincs teendő.
      if (!item || item.kind !== 'kgfb' || item.status !== 'confirmed') return { sent: false };
      await mailer.send(kgfbReminderMail(item, config.siteUrl));
      await store.delete(pk);
      return { sent: true };
    } catch (error) {
      logError('kgfb-send', error);
      throw error; // a Scheduler újrapróbálja
    }
  };
}
