/** Memóriabeli megvalósítások: a tesztekhez és a helyi futtatáshoz (AWS nélkül). */
import type {
  MailMessage,
  Mailer,
  NewsletterSubscription,
  RateLimiter,
  ReminderScheduler,
  ScheduleTime,
  Subscription,
  SubscriptionStore,
} from '../lib/ports';

export class MemoryMailer implements Mailer {
  readonly sent: MailMessage[] = [];
  readonly raw: { to: string; raw: string }[] = [];
  /** Ezekre a címekre a küldés hibát dob (teszthez). */
  readonly failFor = new Set<string>();
  constructor(private readonly onSend?: (m: MailMessage) => void) {}
  async send(m: MailMessage) {
    if (this.failFor.has(m.to)) throw Object.assign(new Error('elutasítva'), { name: 'MessageRejected' });
    this.sent.push(m);
    this.onSend?.(m);
  }
  async sendRaw(to: string, raw: Uint8Array) {
    this.raw.push({ to, raw: Buffer.from(raw).toString('latin1') });
  }
}

export class MemoryStore implements SubscriptionStore {
  readonly items = new Map<string, Subscription>();
  async get(pk: string) {
    return this.items.get(pk) ?? null;
  }
  async getByToken(token: string) {
    return [...this.items.values()].find((i) => i.token === token) ?? null;
  }
  async put(item: Subscription) {
    this.items.set(item.pk, structuredClone(item));
  }
  async confirm(pk: string, confirmedAt: string) {
    const item = this.items.get(pk);
    if (!item) throw new Error('ConditionalCheckFailed');
    this.items.set(pk, { ...item, status: 'confirmed', confirmedAt, ttl: undefined });
  }
  async delete(pk: string) {
    this.items.delete(pk);
  }
  async confirmedNewsletter() {
    return [...this.items.values()].filter(
      (i): i is NewsletterSubscription => i.kind === 'newsletter' && i.status === 'confirmed',
    );
  }
}

export class MemoryLimiter implements RateLimiter {
  readonly counts = new Map<string, number>();
  async hit(key: string, limit: number) {
    const n = (this.counts.get(key) ?? 0) + 1;
    this.counts.set(key, n);
    return n <= limit;
  }
}

export class MemoryScheduler implements ReminderScheduler {
  readonly schedules = new Map<string, { at: ScheduleTime; payload: { pk: string } }>();
  async create(name: string, at: ScheduleTime, payload: { pk: string }) {
    this.schedules.set(name, { at, payload });
  }
  async delete(name: string) {
    this.schedules.delete(name);
  }
}
