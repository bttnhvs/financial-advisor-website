import { createHmac, timingSafeEqual } from 'node:crypto';
import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from 'aws-lambda';

export type ApiEvent = APIGatewayProxyEventV2;
export type ApiResult = APIGatewayProxyStructuredResultV2;

/** Hibakódok, amelyeket a frontend is ismer (src/app/core/lead.service.ts). */
export type ApiError = 'invalid' | 'forbidden' | 'rate-limited' | 'not-found' | 'server';

/**
 * A 403-at a CloudFront az S3 hiányzó fájljaira cseréli le (index.html, 404-es státusszal – infra/lib/site-stack.ts),
 * ezért az API sosem ad 403-at: a „forbidden” 401.
 */
const STATUS: Record<ApiError, number> = {
  invalid: 400,
  forbidden: 401,
  'not-found': 404,
  'rate-limited': 429,
  server: 500,
};

export function ok(body: Record<string, unknown> = {}): ApiResult {
  return json(200, { ok: true, ...body });
}

export function fail(error: ApiError): ApiResult {
  return json(STATUS[error], { ok: false, error });
}

function json(statusCode: number, body: Record<string, unknown>): ApiResult {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    body: JSON.stringify(body),
  };
}

function header(event: ApiEvent, name: string): string | undefined {
  return event.headers?.[name.toLowerCase()] ?? undefined;
}

/** A kérés törzse JSON-ként; hibás vagy túl nagy törzsnél null. */
export function parseJson(event: ApiEvent, maxBytes = 10_000): Record<string, unknown> | null {
  if (!event.body) return null;
  const text = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body;
  if (Buffer.byteLength(text) > maxBytes) return null;
  try {
    const value: unknown = JSON.parse(text);
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/**
 * Csak a CloudFronton át érkező kérést engedjük: a CloudFront egy titkos fejlécet tesz rá (infra/lib/site-stack.ts).
 * Üres `secret` (helyi teszt) esetén nem ellenőriz.
 */
export function fromCloudFront(event: ApiEvent, secret: string): boolean {
  if (!secret) return true;
  const got = Buffer.from(header(event, 'x-origin-verify') ?? '');
  const want = Buffer.from(secret);
  return got.length === want.length && timingSafeEqual(got, want);
}

/**
 * A látogató IP-címe a CloudFront által beállított (nem hamisítható) `CloudFront-Viewer-Address` fejlécből
 * („198.51.100.10:46532” vagy „2001:db8::1:46532” – a port az utolsó kettőspont után).
 */
export function viewerIp(event: ApiEvent): string {
  const address = header(event, 'cloudfront-viewer-address');
  if (address) return address.slice(0, address.lastIndexOf(':'));
  return event.requestContext?.http?.sourceIp ?? 'unknown';
}

/** Egyirányú, kulcsolt hash: az IP-cím maga sehol nem tárolódik. */
export function hashIp(ip: string, secret: string): string {
  return createHmac('sha256', secret || 'local').update(ip).digest('base64url').slice(0, 22);
}
