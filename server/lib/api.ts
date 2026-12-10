import type { Config } from './config';
import { type ApiEvent, type ApiResult, fail, fromCloudFront, hashIp, viewerIp } from './http';
import type { Mailer, RateLimiter, ReminderScheduler, SubscriptionStore } from './ports';

export interface ApiDeps {
  config: Config;
  mailer: Mailer;
  store: SubscriptionStore;
  limiter: RateLimiter;
  scheduler: ReminderScheduler;
  now: () => Date;
  newToken: () => string;
}

export type ApiHandler = (event: ApiEvent) => Promise<ApiResult>;

interface ApiOptions {
  /** A Lambda neve a logban és a rate limit kulcsában. */
  name: string;
  /** Ennyi kérés/óra/IP. */
  perHour: number;
}

/**
 * Közös keret az API-Lambdákhoz: csak CloudFronton át, IP-nkénti rate limit (hash-elt IP-vel),
 * és a hibák naplózása személyes adat nélkül (csak a hiba típusa kerül a logba).
 */
export function apiHandler(
  options: ApiOptions,
  deps: ApiDeps,
  run: (event: ApiEvent, deps: ApiDeps) => Promise<ApiResult>,
): ApiHandler {
  return async (event) => {
    if (!fromCloudFront(event, deps.config.originSecret)) return fail('forbidden');
    try {
      const key = `${options.name}#${hashIp(viewerIp(event), deps.config.originSecret)}`;
      if (!(await deps.limiter.hit(key, options.perHour, 3600))) return fail('rate-limited');
      return await run(event, deps);
    } catch (error) {
      logError(options.name, error);
      return fail('server');
    }
  };
}

/** Csak a hiba neve és kódja – a hibaüzenetben lehetne e-mail-cím, ezért az nem kerül a logba. */
export function logError(name: string, error: unknown): void {
  const e = error as { name?: string; code?: string; $metadata?: { httpStatusCode?: number } };
  console.error(JSON.stringify({ fn: name, error: e?.name ?? 'Error', code: e?.code, status: e?.$metadata?.httpStatusCode }));
}
