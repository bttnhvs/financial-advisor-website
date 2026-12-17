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

/** TODO: Balázs Google Cégprofil értékelései – amíg null, a link nem látszik. */
export const GOOGLE_REVIEWS_URL: string | null = null;

/** TODO: a rocket.web oldal URL-je – amíg null, a jelvény nem link. */
export const CREDIT_URL: string | null = null;

export interface NavItem {
  label: string;
  link: string;
  fragment?: string;
}

export const MAIN_NAV: readonly NavItem[] = [
  { label: 'Szolgáltatások', link: '/', fragment: 'maganszemelyek' },
  { label: 'Vállalkozásoknak', link: '/vallalkozasoknak' },
  { label: 'Rólam', link: '/rolam' },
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

/** A 9 szolgáltatásoldal – a lábléc sorrendjében. */
export const SERVICES: readonly PageEntry[] = [
  { path: 'lakas-vagyonbiztositas', title: 'Lakás- és vagyonbiztosítás', footerLabel: 'Lakásbiztosítás' },
  { path: 'gepjarmu-biztositas', title: 'Gépjármű-biztosítás', footerLabel: 'Gépjármű-biztosítás' },
  { path: 'elet-balesetbiztositas', title: 'Élet- és balesetbiztosítás', footerLabel: 'Élet- és balesetbiztosítás' },
  { path: 'megtakaritas', title: 'Megtakarítás', footerLabel: 'Megtakarítások' },
  { path: 'nyugdij', title: 'Nyugdíj-előtakarékosság', footerLabel: 'Nyugdíjcélú megoldások' },
  { path: 'egeszsegpenztar', title: 'Egészségpénztár', footerLabel: 'Egészségpénztár' },
  { path: 'hitel', title: 'Hitel', footerLabel: 'Hitelek' },
  { path: 'vallalkozasoknak', title: 'Vállalkozásoknak', footerLabel: 'Vállalkozásoknak' },
  { path: 'tarsashaz-biztositas', title: 'Társasház-biztosítás', footerLabel: 'Társasház-biztosítás' },
];

/** Jogi oldalak – a lábléc alsó sorának sorrendjében. */
export const LEGAL_PAGES: readonly PageEntry[] = [
  { path: 'impresszum', title: 'Impresszum', footerLabel: 'Impresszum' },
  { path: 'adatkezeles', title: 'Adatkezelési tájékoztató', footerLabel: 'Adatkezelési tájékoztató' },
  { path: 'panaszkezeles', title: 'Panaszkezelés', footerLabel: 'Panaszkezelés' },
  { path: 'sutik', title: 'Sütik', footerLabel: 'Sütibeállítások' },
  { path: 'kozvetitoi-tajekoztato', title: 'Közvetítői tájékoztató', footerLabel: 'Közvetítői tájékoztató' },
];
