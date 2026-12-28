/**
 * Az oldal közös adatai: elérhetőség, navigáció, szolgáltatások, jogi oldalak.
 * Forrás: CLAUDE.md „Elérhetőség” és design/pages/*.html fejléc/lábléc.
 */

export const SITE_NAME = 'Babarczi Balázs';

/** Éles domain (canonical, og:url, sitemap). */
export const SITE_URL = 'https://babarczibalazs.hu';

/** A böngészőfül-cím vége a dizájn szerint: „Rólam – Babarczi Balázs, Szeged”. */
export const TITLE_SUFFIX = `${SITE_NAME}, Szeged`;

export const CONTACT = {
  phoneDisplay: '+36 30 xxx xxxx',
  phoneHref: 'tel:+3630xxxxxxx',
  whatsappUrl: 'https://wa.me/3630xxxxxxx',
  email: 'info@babarczibalazs.hu',
  /** Digitális névjegykártya – amíg null, a gomb nem látszik (az OVB-s névjegy nem tüntethető fel). */
  businessCardUrl: null as string | null,
  /** TODO: Balázstól – amíg null, a lábléc nem mutatja. */
  linkedinUrl: null as string | null,
  city: 'Szeged',
} as const;

/**
 * Vékony figyelmeztető csík minden oldal tetején. ÉLESÍTÉSKOR: null – ekkor a csík eltűnik.
 */
export const DEV_NOTICE: string | null =
  'Az oldal fejlesztés alatt áll. A tartalma még nem végleges, és nem minősül ajánlatnak vagy tanácsadásnak.';

/** TODO: Balázs Google Cégprofil értékelései – amíg null, a link nem látszik. */
export const GOOGLE_REVIEWS_URL: string | null = null;

/** A láblécben lévő RocketWeb jelvény linkje. TODO: ha él a rocketweb.hu domain, arra cserélni. */
export const CREDIT_URL: string | null = 'https://d852mtg35xrwk.cloudfront.net';

/**
 * Umami látogatottságmérés: az Umami felületén felvett webhely követőkódjának `src` és `data-website-id` értéke
 * (nem titkos). Csak az éles buildben és az éles domainen mér; null esetén semmi nem töltődik be.
 * Ha a szolgáltató változik, az adatkezelési és a süti-tájékoztatót is módosítani kell (legal.content.ts).
 */
export const ANALYTICS: { scriptUrl: string; websiteId: string } | null = {
  scriptUrl: 'https://cloud.umami.is/script.js',
  websiteId: 'ced29e52-d04b-4671-b829-cf25a99b05da',
};

export interface NavItem {
  label: string;
  link: string;
  fragment?: string;
}

/** A „Szolgáltatások ▾” lenyíló menü után következő menüpontok. */
export const MAIN_NAV: readonly NavItem[] = [
  { label: 'Rólam', link: '/rolam' },
  { label: 'Blog', link: '/blog' },
  { label: 'Kapcsolat', link: '/kapcsolat' },
];

export interface PageEntry {
  /** URL-szegmens, egyben az oldal azonosítója. */
  path: string;
  /** Böngészőfül-cím eleje. */
  title: string;
  /** Felirat a lábléc linklistájában. */
  footerLabel: string;
}

export interface ServiceEntry extends PageEntry {
  /** A fejléc „Szolgáltatások” lenyíló menüjének csoportja és felirata. */
  group: 'private' | 'business';
  navLabel: string;
  /** Összefoglaló oldal: van útvonala, de a menüben és a láblécben a saját témái szerepelnek helyette. */
  overview?: true;
}

/** A szolgáltatásoldalak – a menü és a lábléc sorrendjében. A `footerLabel` itt a böngészőfül-cím eleje. */
export const SERVICES: readonly ServiceEntry[] = [
  { path: 'lakas-vagyonbiztositas', title: 'Lakás- és vagyonbiztosítás', footerLabel: 'Lakásbiztosítás', group: 'private', navLabel: 'Lakás- és vagyonbiztosítás' },
  { path: 'gepjarmu-biztositas', title: 'Gépjármű-biztosítás', footerLabel: 'Gépjármű-biztosítás', group: 'private', navLabel: 'Gépjármű-biztosítás' },
  { path: 'elet-balesetbiztositas', title: 'Élet- és balesetbiztosítás', footerLabel: 'Élet- és balesetbiztosítás', group: 'private', navLabel: 'Élet- és balesetbiztosítás' },
  { path: 'megtakaritas', title: 'Megtakarítás', footerLabel: 'Megtakarítások', group: 'private', navLabel: 'Megtakarítás' },
  { path: 'nyugdij', title: 'Nyugdíj-előtakarékosság', footerLabel: 'Nyugdíjcélú megoldások', group: 'private', navLabel: 'Nyugdíj-előtakarékosság' },
  { path: 'egeszsegpenztar', title: 'Egészségpénztár', footerLabel: 'Egészségpénztár', group: 'private', navLabel: 'Egészségpénztár' },
  { path: 'hitel', title: 'Bankszámla, hitel', footerLabel: 'Bankszámla, hitel', group: 'private', navLabel: 'Bankszámla, hitel' },
  { path: 'vallalkozasoknak', title: 'Vállalkozásoknak', footerLabel: 'Vállalkozásoknak', group: 'business', navLabel: 'Vállalkozásoknak', overview: true },
  { path: 'vallalati-bankszamla-hitel', title: 'Vállalati bankszámla, hitel', footerLabel: 'Vállalati bankszámla, hitel', group: 'business', navLabel: 'Vállalati bankszámla, hitel' },
  { path: 'vallalati-biztositas', title: 'Vállalati biztosítás', footerLabel: 'Vállalati biztosítás', group: 'business', navLabel: 'Vállalati biztosítás' },
  { path: 'csoportos-balesetbiztositas', title: 'Vállalati csoportos balesetbiztosítás', footerLabel: 'Vállalati csoportos balesetbiztosítás', group: 'business', navLabel: 'Vállalati csoportos balesetbiztosítás' },
  { path: 'biztositasi-szerzodes-audit', title: 'Biztosítási szerződés audit', footerLabel: 'Biztosítási szerződés audit', group: 'business', navLabel: 'Biztosítási szerződés audit' },
  { path: 'adokedvezmeny-allami-tamogatas', title: 'Adókedvezmény, állami támogatás', footerLabel: 'Adókedvezmény, állami támogatás', group: 'business', navLabel: 'Adókedvezmény, állami támogatás' },
  { path: 'tarsashaz-biztositas', title: 'Társasház-biztosítás', footerLabel: 'Társasház-biztosítás', group: 'business', navLabel: 'Társasház-biztosítás' },
];

const menuItems = (group: ServiceEntry['group']): readonly NavItem[] =>
  SERVICES.filter((s) => s.group === group && !s.overview).map((s) => ({ label: s.navLabel, link: '/' + s.path }));

/** A lenyíló menü és a lábléc két oszlopa. */
export const SERVICE_GROUPS: readonly { id: ServiceEntry['group']; label: string; items: readonly NavItem[] }[] = [
  { id: 'private', label: 'Magánszemélyeknek', items: menuItems('private') },
  { id: 'business', label: 'Vállalkozásoknak', items: menuItems('business') },
];

/** Jogi oldalak – a lábléc alsó sorának sorrendjében. */
export const LEGAL_PAGES: readonly PageEntry[] = [
  { path: 'impresszum', title: 'Impresszum', footerLabel: 'Impresszum' },
  { path: 'adatkezeles', title: 'Adatkezelési tájékoztató', footerLabel: 'Adatkezelési tájékoztató' },
  { path: 'panaszkezeles', title: 'Panaszkezelés', footerLabel: 'Panaszkezelés' },
  { path: 'sutik', title: 'Sütik', footerLabel: 'Sütibeállítások' },
  { path: 'kozvetitoi-tajekoztato', title: 'Közvetítői tájékoztató', footerLabel: 'Közvetítői tájékoztató' },
];
