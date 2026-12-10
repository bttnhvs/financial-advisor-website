/**
 * Hírlevél- és KGFB-emlékeztető feliratkozás: Turnstile-ellenőrzés, majd Brevo double opt-in.
 * A Cloudflare Pages Function (functions/api/subscribe.ts) hívja; a Brevo API-kulcs csak itt, szerveroldalon él.
 * Beállítás: functions/README.md.
 */

export interface Env {
  BREVO_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  /** Brevo lista azonosítója (szám) a hírlevélhez. */
  BREVO_LIST_NEWSLETTER?: string;
  /** Brevo lista azonosítója (szám) a KGFB-emlékeztetőhöz. */
  BREVO_LIST_KGFB?: string;
  /** A double opt-in megerősítő levél sablonjának azonosítója. */
  BREVO_DOI_TEMPLATE_ID?: string;
  /** Ide érkezik a látogató a megerősítő linkre kattintás után. */
  BREVO_DOI_REDIRECT_URL?: string;
}

type Fetch = typeof fetch;

const REQUIRED_ENV: (keyof Env)[] = [
  'BREVO_API_KEY',
  'TURNSTILE_SECRET_KEY',
  'BREVO_LIST_NEWSLETTER',
  'BREVO_LIST_KGFB',
  'BREVO_DOI_TEMPLATE_ID',
  'BREVO_DOI_REDIRECT_URL',
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

interface KgfbDates {
  start: string;
  anniversary: string;
  deadline: string;
  remindOn: string;
}

interface SubscribeBody {
  type: 'newsletter' | 'kgfb';
  email: string;
  name?: string;
  kgfb?: KgfbDates;
  turnstileToken: string;
}

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !ISO_DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

/** A kliens adatainak ellenőrzése – a böngészős validáció megkerülhető, ezért itt is kell. */
export function parseBody(raw: unknown): SubscribeBody | null {
  if (!raw || typeof raw !== 'object') return null;
  const b = raw as Record<string, unknown>;

  if (b['type'] !== 'newsletter' && b['type'] !== 'kgfb') return null;
  if (b['consent'] !== true) return null;
  const email = typeof b['email'] === 'string' ? b['email'].trim() : '';
  if (!EMAIL_RE.test(email) || email.length > 254) return null;
  const token = b['turnstileToken'];
  if (typeof token !== 'string' || !token || token.length > 2048) return null;

  const name = typeof b['name'] === 'string' ? b['name'].trim() : undefined;
  if (name !== undefined && name.length > 100) return null;

  if (b['type'] === 'newsletter') return { type: 'newsletter', email, name, turnstileToken: token };

  const k = b['kgfb'] as Record<string, unknown> | undefined;
  if (!name || !k) return null;
  const dates = { start: k['start'], anniversary: k['anniversary'], deadline: k['deadline'], remindOn: k['remindOn'] };
  if (!Object.values(dates).every(isIsoDate)) return null;
  return { type: 'kgfb', email, name, kgfb: dates as KgfbDates, turnstileToken: token };
}

async function verifyTurnstile(token: string, secret: string, ip: string | null, fetchFn: Fetch): Promise<boolean> {
  const form = new URLSearchParams({ secret, response: token });
  if (ip) form.set('remoteip', ip);
  try {
    const res = await fetchFn('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

/** Brevo kontakt-attribútumok. A Brevóban előre létre kell hozni őket (functions/README.md). */
export function brevoAttributes(body: SubscribeBody): Record<string, string> {
  const attrs: Record<string, string> = {};
  if (body.name) attrs['NEV'] = body.name;
  if (body.kgfb) {
    attrs['KGFB_KEZDET'] = body.kgfb.start;
    attrs['KGFB_EVFORDULO'] = body.kgfb.anniversary;
    attrs['KGFB_HATARIDO'] = body.kgfb.deadline;
    attrs['KGFB_EMLEKEZTETO'] = body.kgfb.remindOn;
  }
  return attrs;
}

export async function handleSubscribe(request: Request, env: Env, fetchFn: Fetch = fetch): Promise<Response> {
  const missing = REQUIRED_ENV.filter((key) => !env[key]);
  if (missing.length) {
    console.error('subscribe: hiányzó környezeti változók:', missing.join(', '));
    return json(500, { ok: false, error: 'not-configured' });
  }

  const body = parseBody(await request.json().catch(() => null));
  if (!body) return json(400, { ok: false, error: 'invalid' });

  const ip = request.headers.get('CF-Connecting-IP');
  if (!(await verifyTurnstile(body.turnstileToken, env.TURNSTILE_SECRET_KEY!, ip, fetchFn))) {
    return json(403, { ok: false, error: 'captcha' });
  }

  const listId = Number(body.type === 'kgfb' ? env.BREVO_LIST_KGFB : env.BREVO_LIST_NEWSLETTER);
  const res = await fetchFn('https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
    method: 'POST',
    headers: { 'api-key': env.BREVO_API_KEY!, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      email: body.email,
      attributes: brevoAttributes(body),
      includeListIds: [listId],
      templateId: Number(env.BREVO_DOI_TEMPLATE_ID),
      redirectionUrl: env.BREVO_DOI_REDIRECT_URL,
    }),
  }).catch(() => null);

  if (!res || !res.ok) {
    console.error('subscribe: Brevo hiba', res?.status, await res?.text().catch(() => ''));
    return json(502, { ok: false, error: 'upstream' });
  }
  return json(200, { ok: true });
}
