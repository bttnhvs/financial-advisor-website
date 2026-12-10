/**
 * Külső szolgáltatások nyilvános kulcsai. A `TODO_` kezdetű érték helyőrző.
 *
 * - Web3Forms access key: https://web3forms.com (regisztráció az info@babarczibalazs.hu címmel).
 *   Nyilvános kulcs, a böngészőbe kerül. Turnstile-ellenőrzéshez a Web3Forms Pro csomag kell
 *   (a titkos kulcsot a Web3Forms felületén kell megadni).
 * - Cloudflare Turnstile site key: Cloudflare → Turnstile → widget hozzáadása a domainhez.
 *   A titkos kulcs a Pages Function környezeti változója (functions/README.md).
 * - A Brevo API-kulcs SOHA nem kerülhet ide: a feliratkozás a /api/subscribe Pages Functionön megy.
 */
export const INTEGRATIONS = {
  web3forms: {
    endpoint: 'https://api.web3forms.com/submit',
    accessKey: 'TODO_WEB3FORMS_ACCESS_KEY',
  },
  turnstile: {
    siteKey: 'TODO_TURNSTILE_SITE_KEY',
    /** A Cloudflare hivatalos teszt-kulcsa (mindig átengedi): fejlesztéskor, ha még nincs valódi kulcs. */
    devTestSiteKey: '1x00000000000000000000AA',
    scriptUrl: 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit',
  },
  subscribeEndpoint: '/api/subscribe',
} as const;

export function isConfigured(value: string): boolean {
  return value.length > 0 && !value.startsWith('TODO_');
}
