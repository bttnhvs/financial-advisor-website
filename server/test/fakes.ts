/** Memóriabeli hamisítványok a ports.ts interfészeihez. */
import type { ApiDeps } from '../lib/api';
import type { Config } from '../lib/config';
import type { ApiEvent } from '../lib/http';
import type {
  MailMessage,
  NewsletterSubscription,
  RateLimiter,
  ReminderScheduler,
  ScheduleTime,
  Subscription,
  SubscriptionStore,
} from '../lib/ports';

export const SECRET = 'titkos-fejlec';

export const config: Config = {
  siteUrl: 'https://babarczibalazs.hu',
  mailFrom: 'Babarczi Balázs <weboldal@babarczibalazs.hu>',
  contactTo: 'info@babarczibalazs.hu',
  forwardTo: 'balazs@gmail.example',
  forwardFrom: 'tovabbitas@babarczibalazs.hu',
  originSecret: SECRET,
};

export class FakeMailer {
  readonly sent: MailMessage[] = [];
  readonly raw: { to: string; raw: string }[] = [];
  failFor = new Set<string>();
  async send(m: MailMessage) {
    if (this.failFor.has(m.to)) throw Object.assign(new Error(`hiba: ${m.to}`), { name: 'MessageRejected' });
    this.sent.push(m);
  }
  async sendRaw(to: string, raw: Uint8Array) {
    this.raw.push({ to, raw: Buffer.from(raw).toString('latin1') });
  }
}

export class FakeStore implements SubscriptionStore {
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

export class FakeLimiter implements RateLimiter {
  readonly counts = new Map<string, number>();
  async hit(key: string, limit: number) {
    const n = (this.counts.get(key) ?? 0) + 1;
    this.counts.set(key, n);
    return n <= limit;
  }
}

export class FakeScheduler implements ReminderScheduler {
  readonly schedules = new Map<string, { at: ScheduleTime; payload: { pk: string } }>();
  async create(name: string, at: ScheduleTime, payload: { pk: string }) {
    this.schedules.set(name, { at, payload });
  }
  async delete(name: string) {
    this.schedules.delete(name);
  }
}

export function makeDeps(now = new Date('2026-12-10T10:00:00Z')) {
  let n = 0;
  const deps = {
    config,
    mailer: new FakeMailer(),
    store: new FakeStore(),
    limiter: new FakeLimiter(),
    scheduler: new FakeScheduler(),
    now: () => now,
    newToken: () => `token-${String(++n).padStart(20, '0')}`,
  };
  return deps satisfies ApiDeps;
}

export function event(body: unknown, opts: { secret?: string; ip?: string; query?: Record<string, string> } = {}): ApiEvent {
  return {
    version: '2.0',
    routeKey: 'POST /api/x',
    rawPath: '/api/x',
    rawQueryString: '',
    queryStringParameters: opts.query,
    headers: {
      'x-origin-verify': opts.secret ?? SECRET,
      'cloudfront-viewer-address': `${opts.ip ?? '198.51.100.10'}:46532`,
      'content-type': 'application/json',
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
    isBase64Encoded: false,
    requestContext: { http: { method: 'POST', sourceIp: '10.0.0.1' } },
  } as unknown as ApiEvent;
}

export function parse(result: { statusCode?: number; body?: string }) {
  return { status: result.statusCode, body: JSON.parse(result.body ?? '{}') as Record<string, unknown> };
}
