/**
 * Csak a bemutató buildben (npm run build:demo, angular.json „define”) igaz.
 * A bemutató a CloudFront saját címén fut, noindex, backend nélkül: az űrlapok szimulálnak,
 * és a MINTA ügyfélvélemények is látszanak (élesben soha).
 */
declare const DEMO_BUILD: boolean | undefined;

export const IS_DEMO_BUILD = typeof DEMO_BUILD !== 'undefined' && DEMO_BUILD;
