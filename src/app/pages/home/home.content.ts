/**
 * A főoldal szövegei – forrás: design/pages/01-fooldal.html.
 * A [szögletes zárójeles] részek helyőrzők, Balázstól várjuk az adatot (lásd CLAUDE.md).
 */
import type { IconName } from '../../shared/icon/icon';

export interface LinkRef {
  label: string;
  link: string;
  fragment?: string;
}

export const HERO = {
  badge: 'OVB pénzügyi tanácsadó · Szeged és környéke',
  title: 'Pénzügyi biztonság, személyesen – Önnek és a vállalkozásának',
  lead: 'Biztosítások, megtakarítások, nyugdíjcélú megoldások és vállalati pénzügyek egy kézben. Átlátható tanácsadás, ami az Ön céljaiból indul ki.',
  stats: [
    { value: '[X] év', label: 'tapasztalat a pénzügyi tanácsadásban' },
    { value: '[X] elismerés', label: 'szakmai elismerés és sikeres vizsga' },
    { value: 'Szeged', label: 'személyes találkozó vagy online' },
  ],
};

export const LIFE_SITUATIONS: readonly {
  icon: IconName;
  title: string;
  text: string;
  links: LinkRef[];
}[] = [
  {
    icon: 'home',
    title: 'Első lakást veszünk',
    text: 'Hitel, lakásbiztosítás és egy reális havi keret – egy kézben.',
    links: [
      { label: 'Hitel', link: '/hitel' },
      { label: 'Lakásbiztosítás', link: '/lakas-vagyonbiztositas' },
    ],
  },
  {
    icon: 'car',
    title: 'Autót vettem',
    text: 'Átíráskor új kötelező kell – és érdemes a CASCO-t is átgondolni.',
    links: [{ label: 'Gépjármű-biztosítás', link: '/gepjarmu-biztositas' }],
  },
  {
    icon: 'heart',
    title: 'Babát várunk',
    text: 'Ha bővül a család, a biztonságra és a jövőre is gondolni kell.',
    links: [
      { label: 'Életbiztosítás', link: '/elet-balesetbiztositas' },
      { label: 'Megtakarítás', link: '/megtakaritas' },
    ],
  },
  {
    icon: 'clock',
    title: 'A nyugdíjamra gondolok',
    text: 'Minél korábban kezdi, annál többet dolgozik a pénz – és az állam is hozzátesz.',
    links: [
      { label: 'Nyugdíjcélú megoldások', link: '/nyugdij' },
      { label: 'Egészségpénztár', link: '/egeszsegpenztar' },
    ],
  },
  {
    icon: 'briefcase',
    title: 'Vállalkozást indítok',
    text: 'Bankszámla, hitel és a cég biztosításai – az első naptól rendben.',
    links: [{ label: 'Vállalkozásoknak', link: '/vallalkozasoknak' }],
  },
  {
    icon: 'building',
    title: 'Társasházat képviselek',
    text: 'Közös képviselőként átlátható, jól összehasonlított biztosítás kell.',
    links: [{ label: 'Társasház-biztosítás', link: '/tarsashaz-biztositas' }],
  },
];

export const PRIVATE_SERVICES: readonly {
  image: string;
  alt: string;
  title: string;
  text: string;
  links: LinkRef[];
}[] = [
  {
    image: 'images/lakas-kulcsatadas.jpg',
    alt: 'Kulcsátadás új otthonban',
    title: 'Lakás- és gépjármű-biztosítás',
    text: 'Lakásbiztosítás, kötelező (KGFB) és CASCO – a legjobb ajánlatok összehasonlítva.',
    links: [
      { label: 'Lakás', link: '/lakas-vagyonbiztositas' },
      { label: 'Gépjármű', link: '/gepjarmu-biztositas' },
    ],
  },
  {
    image: 'images/megtakaritas-malacpersely.jpg',
    alt: 'Malacpersely érmékkel',
    title: 'Megtakarítások',
    text: 'Rendszeres és egyszeri megtakarítás, gyermekjövő, vagyonépítés – adókedvezményekkel.',
    links: [{ label: 'Részletek', link: '/megtakaritas' }],
  },
  {
    image: 'images/nyugdij-konzultacio.jpg',
    alt: 'Pénzügyi terv átbeszélése',
    title: 'Nyugdíjcélú megoldások',
    text: 'Önkéntes nyugdíjpénztár és nyugdíj jellegű megtakarítás, 20% állami adójóváírással.',
    links: [{ label: 'Részletek', link: '/nyugdij' }],
  },
  {
    image: 'images/hitel-kulcs.jpg',
    alt: 'Pár kulcsot tart új otthona előtt',
    title: 'Hitelek magánszemélyeknek',
    text: 'Lakáshitel, személyi kölcsön, állami támogatású konstrukciók – több bank ajánlatát átnézzük együtt.',
    links: [{ label: 'Részletek', link: '/hitel' }],
  },
  {
    image: 'images/egeszsegpenztar-orvos.jpg',
    alt: 'Orvosi konzultáció',
    title: 'Egészségpénztár',
    text: 'Gyógyszerek, szűrések, szemüveg a pénztári egyenlegből – a befizetések után adó-visszatérítés is jár.',
    links: [{ label: 'Részletek', link: '/egeszsegpenztar' }],
  },
  {
    image: 'images/elet-csalad.jpg',
    alt: 'Család sétál együtt',
    title: 'Élet- és balesetbiztosítások',
    text: 'Vagyonvédelem és anyagi biztonság a családnak, bármilyen élethelyzetben.',
    links: [{ label: 'Részletek', link: '/elet-balesetbiztositas' }],
  },
];

export const BUSINESS_ITEMS: readonly { title: string; text: string; link: string }[] = [
  {
    title: 'Vállalati bankszámlák',
    text: 'A cég méretéhez illő számlacsomag, kedvező díjakkal.',
    link: '/vallalkozasoknak',
  },
  {
    title: 'Hitelek',
    text: 'Beruházási és forgóeszközhitel, állami támogatású konstrukciók.',
    link: '/vallalkozasoknak',
  },
  {
    title: 'Vállalati termékek',
    text: 'Vagyon-, felelősség- és munkavállalói biztosítások.',
    link: '/vallalkozasoknak',
  },
  {
    title: 'Társasház-biztosítás',
    text: 'Átfogó védelem az épületnek és a lakóközösségnek.',
    link: '/tarsashaz-biztositas',
  },
];

export const ABOUT = {
  title: 'Babarczi Balázs vagyok, pénzügyi tanácsadó',
  text: '[X] éve segítek magánszemélyeknek és vállalkozásoknak eligazodni a biztosítások, megtakarítások és hitelek világában. Az OVB tanácsadójaként több szolgáltató ajánlatát hasonlítom össze, így mindig azt javaslom, ami valóban az Ön helyzetéhez illik.',
  bullets: ['Több szolgáltató ajánlata', 'Érthető magyarázat', 'Hosszú távú kapcsolat'],
  awards: [
    { icon: 'trophy', title: '[Elismerés neve]', meta: '[Évszám · OVB]' },
    { icon: 'trophy', title: '[Elismerés neve]', meta: '[Évszám · OVB]' },
    { icon: 'graduation', title: '[Vizsga / képesítés neve]', meta: '[Évszám · vizsgaszervező]' },
    { icon: 'graduation', title: '[Vizsga / képesítés neve]', meta: '[Évszám · vizsgaszervező]' },
  ] satisfies { icon: IconName; title: string; meta: string }[],
};

export const STEPS: readonly { title: string; text: string }[] = [
  { title: 'Ismerkedés', text: 'Kitölti az űrlapot, és hamarosan visszahívom.' },
  { title: 'Igényfelmérés', text: 'Személyesen Szegeden vagy online átbeszéljük a céljait.' },
  { title: 'Személyre szabott ajánlat', text: 'Összehasonlított ajánlatokat kap, kötelezettség nélkül.' },
];

export const PRICING_POINTS: readonly { strong: string; text: string }[] = [
  { strong: 'Jutalékból.', text: 'Ha Ön szerződést köt, a biztosító vagy a bank fizet nekem – nem Ön.' },
  {
    strong: 'Nem egy csomagot adok el.',
    text: 'Több biztosító és bank ajánlatát hasonlítom össze, és Ön választ. Bármelyik mellett dönt, nekem az a fontos, hogy elégedett legyen.',
  },
  // TODO: „Gyakran olcsóbb is” – Balázs megerősítése kell (CLAUDE.md).
  { strong: 'Gyakran olcsóbb is.', text: 'A biztosítók közvetítőn keresztül sokszor kedvezményt adnak.' },
  {
    strong: 'Nincs kötelezettség.',
    text: 'Ha egyik ajánlat sem tetszik, nem kell aláírnia semmit. A díjazásomról előre, írásban is tájékoztatom.',
  },
];

export interface Testimonial {
  quote: string;
  name: string;
  initials: string;
  meta: string;
  /** MINTA: csak fejlesztői módban látszik, élesben soha (CLAUDE.md: véleményt nem szabad kitalálni). */
  sample: boolean;
}

export const TESTIMONIALS: readonly Testimonial[] = [
  {
    quote:
      'Évekig ugyanaz a lakásbiztosításunk futott, eszembe sem jutott átnézni. Balázs egy délután alatt összehasonlította a lehetőségeket: most kevesebbet fizetünk, és végre beázásra is rendesen fedezve vagyunk.',
    name: 'Kovács Anna',
    initials: 'KA',
    meta: 'Szeged · Lakásbiztosítás',
    sample: true,
  },
  {
    quote:
      'Nem értettem, miért éri meg a nyugdíjpénztár. Balázs türelmesen, számokkal elmagyarázta, mennyi adó-visszatérítést kapok vissza évente. Azóta minden évben ő szól, ha be kell fizetnem a hiányzó részt.',
    name: 'Tóth Gábor',
    initials: 'TG',
    meta: 'Hódmezővásárhely · Nyugdíjpénztár',
    sample: true,
  },
  {
    quote:
      'Az első lakásunk hitelénél nagyon elvesztünk a bankok ajánlatai között. Balázs végigvitt a folyamaton, minden papírnál segített, és olyan konstrukciót talált, ami tényleg belefér a havi keretünkbe.',
    name: 'Nagy Eszter',
    initials: 'NE',
    meta: 'Szeged · Hitel',
    sample: true,
  },
  {
    quote:
      'Kis vállalkozásként nem volt időm a biztosításokkal és a számlavezetéssel foglalkozni. Balázs mindent egy helyre rendezett, és ha kérdésem van, ugyanazon a napon visszahív.',
    name: 'Szabó Péter',
    initials: 'SP',
    meta: 'Makó · Vállalkozás',
    sample: true,
  },
];

export const SEASONAL: readonly { tag: string; title: string; text: string; cta?: LinkRef }[] = [
  {
    tag: 'Évforduló előtt',
    title: 'Kötelező biztosítás váltása',
    text: 'A kötelezőt az évfordulón lehet váltani, de a felmondásnak legalább 30 nappal előtte be kell érkeznie. Szóljon időben, és összehasonlítom az ajánlatokat.',
    cta: { label: 'Évforduló-emlékeztető beállítása', link: '/gepjarmu-biztositas', fragment: 'emlekezteto' },
  },
  {
    tag: 'November–december',
    title: 'Év végi pénztári befizetés',
    text: 'Az önkéntes nyugdíj- és egészségpénztári befizetések 20%-át, évente legfeljebb 150 000 Ft-ot visszakaphatja az adójából. Decemberben még belefér!',
    cta: { label: 'Számolja ki, mennyit kap vissza', link: '/nyugdij', fragment: 'kalkulator' },
  },
  {
    tag: 'Egész évben',
    title: 'Éves biztosítási átnézés',
    text: 'Felújított, új autó, gyerek érkezett? Nézzük át együtt, hogy a lakás-, élet- és gépjármű-biztosításai még fedezik-e, amit kell.',
  },
];

export const FAQ: readonly { q: string; a: string }[] = [
  {
    q: 'Mennyibe kerül a tanácsadás?',
    a: 'Önnek semmibe: a tanácsadás és az első egyeztetés díjtalan, a biztosító vagy a bank fizet jutalékot, ha Ön szerződést köt.',
  },
  {
    q: 'Mennyi adó-visszatérítés jár a nyugdíj- és egészségpénztár után?',
    a: 'A befizetések 20%-a, évente legfeljebb 150 000 Ft – ehhez évi 750 000 Ft befizetés kell. A keret a nyugdíj-, egészség- és önsegélyező pénztárakra együtt vonatkozik.',
  },
  {
    q: 'Mikor válthatok kötelező biztosítást?',
    a: 'A biztosítási évfordulón. A régi szerződés felmondásának legalább 30 nappal az évforduló előtt meg kell érkeznie a biztosítóhoz.',
  },
  {
    q: 'Személyesen vagy online is lehet egyeztetni?',
    a: 'Mindkettő: Szegeden személyesen, vagy telefonon, videóhívásban – ahogy Önnek kényelmes.',
  },
  {
    q: 'Milyen biztosítók és bankok ajánlatai közül választhatok?',
    a: '[Balázs adja meg az OVB aktuális partnerlistája alapján.]',
  },
  {
    q: 'Vállalkozásként is fordulhatok Önhöz?',
    a: 'Igen: vállalati bankszámla, hitel, vállalati biztosítások és társasház-biztosítás ügyében is.',
  },
];
