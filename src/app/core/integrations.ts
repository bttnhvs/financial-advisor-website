/**
 * A saját backend végpontjai (AWS Lambda, API Gateway mögött, a CloudFront /api/* útvonalán – azonos origin).
 * Kód: server/, infrastruktúra: infra/. Külső szolgáltató és nyilvános kulcs nincs.
 */
export const API = {
  contact: '/api/contact',
  subscribe: '/api/subscribe',
  kgfb: '/api/kgfb',
  confirm: '/api/confirm',
  unsubscribe: '/api/unsubscribe',
} as const;
