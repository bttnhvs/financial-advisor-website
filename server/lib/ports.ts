/**
 * A Lambdák külső függőségei interfészként: élesben AWS (aws.ts), tesztben memóriabeli hamisítvány.
 * Így a logika AWS-fiók nélkül tesztelhető.
 */

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
  /** Pl. List-Unsubscribe a hírlevélhez. */
  headers?: Record<string, string>;
}

export interface Mailer {
  send(message: MailMessage): Promise<void>;
  /** Nyers (MIME) levél továbbítása változtatott fejlécekkel. */
  sendRaw(to: string, raw: Uint8Array): Promise<void>;
}

interface SubscriptionBase {
  /** `newsletter#<email>` vagy `kgfb#<id>`. */
  pk: string;
  /** Véletlen, kitalálhatatlan azonosító a megerősítő és a leiratkozó linkhez. */
  token: string;
  email: string;
  status: 'pending' | 'confirmed';
  /** ISO időbélyeg. */
  createdAt: string;
  /** A hozzájárulás bizonyítéka: mikor kattintott a megerősítő linkre. */
  confirmedAt?: string;
  /** A hozzájárulás szövegének verziója (a weboldalon ezt fogadta el). */
  consentVersion: string;
  /** DynamoDB TTL (unix másodperc): a meg nem erősített sor ekkor magától törlődik. */
  ttl?: number;
}

export interface NewsletterSubscription extends SubscriptionBase {
  kind: 'newsletter';
}

export interface KgfbSubscription extends SubscriptionBase {
  kind: 'kgfb';
  name: string;
  /** ÉÉÉÉ-HH-NN dátumok. */
  start: string;
  anniversary: string;
  deadline: string;
  remindOn: string;
}

export type Subscription = NewsletterSubscription | KgfbSubscription;

export interface SubscriptionStore {
  get(pk: string): Promise<Subscription | null>;
  getByToken(token: string): Promise<Subscription | null>;
  put(item: Subscription): Promise<void>;
  /** status = confirmed, confirmedAt beállítva, TTL törölve. */
  confirm(pk: string, confirmedAt: string): Promise<void>;
  delete(pk: string): Promise<void>;
  /** Az összes megerősített hírlevél-feliratkozó. */
  confirmedNewsletter(): Promise<NewsletterSubscription[]>;
}

export interface RateLimiter {
  /** Növeli a számlálót; true, ha még belefér a limitbe. */
  hit(key: string, limit: number, windowSeconds: number): Promise<boolean>;
}

export interface ScheduleTime {
  local: string;
  timeZone: string;
}

export interface ReminderScheduler {
  /** Egyszeri ütemezés: `at.local` = „ÉÉÉÉ-HH-NNTÓÓ:PP:MM” az adott időzónában. */
  create(name: string, at: ScheduleTime, payload: { pk: string }): Promise<void>;
  delete(name: string): Promise<void>;
}

export interface RawMailStore {
  get(bucket: string, key: string): Promise<Uint8Array>;
  delete(bucket: string, key: string): Promise<void>;
}
