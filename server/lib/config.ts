/** A Lambdák beállításai környezeti változókból (infra/lib/site-stack.ts tölti ki). */
export interface Config {
  /** https://babarczibalazs.hu – a levelekben lévő linkekhez. */
  siteUrl: string;
  /** Feladó: pl. „Babarczi Balázs <weboldal@babarczibalazs.hu>”. */
  mailFrom: string;
  /** Ide megy a visszahívás-kérés (info@babarczibalazs.hu). */
  contactTo: string;
  /** Ide továbbítja a mail-forward az info@ címre érkező leveleket (Balázs Gmailje). */
  forwardTo: string;
  /** A továbbított levelek feladója (saját domain kell a DMARC miatt). */
  forwardFrom: string;
  /** A CloudFront titkos fejléce; az IP-hash kulcsa is. Üres = helyi futás, nincs ellenőrzés. */
  originSecret: string;
}

export function configFromEnv(env: NodeJS.ProcessEnv = process.env): Config {
  return {
    siteUrl: env['SITE_URL'] ?? 'https://babarczibalazs.hu',
    mailFrom: env['MAIL_FROM'] ?? 'Babarczi Balázs <weboldal@babarczibalazs.hu>',
    contactTo: env['CONTACT_TO'] ?? 'info@babarczibalazs.hu',
    forwardTo: env['FORWARD_TO'] ?? '',
    forwardFrom: env['FORWARD_FROM'] ?? 'tovabbitas@babarczibalazs.hu',
    originSecret: env['ORIGIN_SECRET'] ?? '',
  };
}

/** A hozzájárulás szövegének verziója. Ha a checkbox szövege érdemben változik, növeld. */
export const CONSENT_VERSION = '2026-12-10';

/** A meg nem erősített feliratkozás ennyi nap után törlődik (DynamoDB TTL). */
export const PENDING_DAYS = 7;

/** Az emlékeztető ekkor megy ki a kijelölt napon (budapesti idő). */
export const REMINDER_HOUR = '08:00:00';
