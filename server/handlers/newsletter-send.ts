/**
 * Hírlevél kiküldése a megerősített feliratkozóknak. Kézzel indítva (infra/README.md):
 *   { "subject": "…", "text": "…", "testTo": "valaki@pelda.hu" }   ← előbb próbalevél egy címre
 *   { "subject": "…", "text": "…", "send": true }                  ← éles kiküldés mindenkinek
 * A `send: true` nélkül csak megszámolja a címzetteket (biztonsági fék).
 */
import { logError } from '../lib/api';
import type { Config } from '../lib/config';
import { newsletterMail } from '../lib/emails';
import type { Mailer, SubscriptionStore } from '../lib/ports';
import { email, text } from '../lib/validate';

export interface NewsletterSendDeps {
  config: Config;
  mailer: Mailer;
  store: SubscriptionStore;
  /** Két levél között (SES küldési sebesség). */
  pause?: () => Promise<void>;
}

export interface NewsletterSendResult {
  recipients: number;
  sent: number;
  failed: number;
}

export function makeNewsletterSend({ config, mailer, store, pause }: NewsletterSendDeps) {
  return async (event: Record<string, unknown>): Promise<NewsletterSendResult> => {
    const subject = text(event['subject'], 150);
    const body = text(event['text'], 50_000, { multiline: true });
    if (!subject || !body) throw new Error('A subject és a text kötelező.');

    if (event['testTo'] !== undefined) {
      const to = email(event['testTo']);
      if (!to) throw new Error('Érvénytelen testTo.');
      await mailer.send(newsletterMail(to, 'proba-token-nem-ervenyes', `[PRÓBA] ${subject}`, body, config.siteUrl));
      return { recipients: 1, sent: 1, failed: 0 };
    }

    const subscribers = await store.confirmedNewsletter();
    if (event['send'] !== true) return { recipients: subscribers.length, sent: 0, failed: 0 };

    let sent = 0;
    let failed = 0;
    for (const s of subscribers) {
      try {
        await mailer.send(newsletterMail(s.email, s.token, subject, body, config.siteUrl));
        sent++;
      } catch (error) {
        failed++;
        logError('newsletter-send', error);
      }
      await pause?.();
    }
    return { recipients: subscribers.length, sent, failed };
  };
}
