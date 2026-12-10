/** Teszt-segédek: a memóriabeli megvalósítások (server/local/memory.ts) és egy API-esemény gyártó. */
import type { ApiDeps } from '../lib/api';
import type { Config } from '../lib/config';
import type { ApiEvent } from '../lib/http';
import { MemoryLimiter, MemoryMailer, MemoryScheduler, MemoryStore } from '../local/memory';

export const SECRET = 'titkos-fejlec';

export const config: Config = {
  siteUrl: 'https://babarczibalazs.hu',
  mailFrom: 'Babarczi Balázs <weboldal@babarczibalazs.hu>',
  contactTo: 'info@babarczibalazs.hu',
  forwardTo: 'balazs@gmail.example',
  forwardFrom: 'tovabbitas@babarczibalazs.hu',
  originSecret: SECRET,
};

export {
  MemoryLimiter as FakeLimiter,
  MemoryMailer as FakeMailer,
  MemoryScheduler as FakeScheduler,
  MemoryStore as FakeStore,
} from '../local/memory';

export function makeDeps(now = new Date('2026-12-10T10:00:00Z')) {
  let n = 0;
  const deps = {
    config,
    mailer: new MemoryMailer(),
    store: new MemoryStore(),
    limiter: new MemoryLimiter(),
    scheduler: new MemoryScheduler(),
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
