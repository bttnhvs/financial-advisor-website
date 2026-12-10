/** A kliens adatainak ellenőrzése: a böngészős validáció megkerülhető, ezért itt is kell. */

const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/;
const PHONE_RE = /^[+()\d\s/-]{6,20}$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TOKEN_RE = /^[A-Za-z0-9_-]{20,64}$/;
/** Vezérlőkarakterek (sortörés kivételével) – fejlécbe/levélbe ne kerüljenek. */
const CONTROL_RE = /[\u0000-\u0009\u000B-\u001F\u007F]/;

export function text(value: unknown, max: number, { required = true, multiline = false } = {}): string | null {
  if (value === undefined || value === null || value === '') return required ? null : '';
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (required && !trimmed) return null;
  if (trimmed.length > max || CONTROL_RE.test(trimmed)) return null;
  if (!multiline && /[\r\n]/.test(trimmed)) return null;
  return trimmed;
}

export function email(value: unknown): string | null {
  const v = text(value, 254);
  return v && EMAIL_RE.test(v) ? v.toLowerCase() : null;
}

export function phone(value: unknown): string | null {
  const v = text(value, 20);
  return v && PHONE_RE.test(v) ? v : null;
}

/** ÉÉÉÉ-HH-NN, valós naptári dátum. */
export function isoDate(value: unknown): string | null {
  if (typeof value !== 'string' || !ISO_DATE_RE.test(value)) return null;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const valid = date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
  return valid && y >= 1990 ? value : null;
}

export function token(value: unknown): string | null {
  return typeof value === 'string' && TOKEN_RE.test(value) ? value : null;
}

/** A rejtett csapdamezőt csak robot tölti ki. */
export function isBot(body: Record<string, unknown>): boolean {
  return typeof body['website'] === 'string' && body['website'].length > 0;
}
