/**
 * Blogbejegyzések. Új bejegyzés: új elem a tömb ELEJÉRE (legújabb elöl) – az útvonal, a lista,
 * a sitemap és az előrenderelés automatikusan követi.
 *
 * Szabályok (CLAUDE.md): magázás, nincs OVB, nincs „alkusz”/„független”, nincs garantált olcsóbb ár,
 * nincs „[X] év” tapasztalat. A számok (20%, 150 000 Ft, 62 500 Ft, 30 nap) a core/rules.ts-ből jönnek.
 */
import { formatFt } from '../../core/format';
import { RULES } from '../../core/rules';

export interface BlogSection {
  heading?: string;
  paragraphs?: readonly string[];
  bullets?: readonly string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  /** Rövid cím a keresőnek, a névvel együtt legfeljebb kb. 65 karakter. */
  seoTitle: string;
  /** Leírás a keresőnek, legfeljebb 160 karakter. */
  seoDescription: string;
  /** A kártyán és a bejegyzés elején. */
  excerpt: string;
  /** ISO dátum (ÉÉÉÉ-HH-NN). */
  date: string;
  readingMinutes: number;
  category: string;
  image: { src: string; alt: string };
  sections: readonly BlogSection[];
  /** A bejegyzés végén ajánlott szolgáltatásoldal. */
  service: { path: string; label: string; interest: string };
}

const huf = formatFt;
const pension = RULES.pensionTaxCredit;
const kgfb = RULES.kgfb;

export const BLOG_POSTS: readonly BlogPost[] = [
  {
    slug: 'nyugdijpenztar-adovisszaterites-ev-vegen',
    seoTitle: 'Nyugdíjpénztár: adó-visszatérítés év végén',
    seoDescription:
      'Mennyit kell befizetni a nyugdíjpénztárba a teljes adó-visszatérítésért, és mire figyeljen az év végén? Rövid, érthető összefoglaló.',
    title: `Nyugdíjpénztár: így kaphat vissza évente akár ${huf(pension.annualCap)}-ot`,
    excerpt:
      'Az önkéntes nyugdíjpénztári befizetés után az állam visszautalja az adója egy részét. Megmutatom, mennyit kell befizetni a teljes összegért, és mire figyeljen az év végén.',
    date: '2026-12-15',
    readingMinutes: 4,
    category: 'Nyugdíj',
    image: { src: 'images/blog-nyugdijpenztar-par.jpg', alt: 'Idősebb pár összeölelkezve egy téli tájban' },
    service: { path: 'nyugdij', label: 'Nyugdíj-előtakarékosság', interest: 'nyugdij' },
    sections: [
      {
        paragraphs: [
          'Ha nyugdíjpénztárba fizet, érdemes figyelnie az adó-visszatérítésre is: a befizetés egy részét az állam az Ön pénztári számlájára utalhatja vissza.',
        ],
      },
      {
        heading: 'Mennyi jár vissza?',
        paragraphs: [
          `Az önkéntes nyugdíjpénztárba befizetett összeg ${pension.rate * 100}%-át igényelheti vissza a személyi jövedelemadójából, évente legfeljebb ${huf(pension.annualCap)}-ot. A teljes összeghez évi ${huf(pension.annualCap / pension.rate)} befizetés kell, ami havonta ${huf(pension.monthlyForFullCap)}.`,
          'A visszatérítés nem a bankszámlájára érkezik, hanem a pénztári számlájára, így tovább gyarapítja a nyugdíjcélú megtakarítását.',
        ],
      },
      {
        heading: 'Mire figyeljen?',
        bullets: [
          'Legfeljebb annyi jár vissza, amennyi személyi jövedelemadója az adókedvezmények (például a családi kedvezmény) levonása után marad.',
          `A ${huf(pension.annualCap)}-os keret közös az egészség- és önsegélyező pénztárral: ha oda is fizet, a visszatérítések összeadódnak.`,
          'Csak az számít bele az adott évbe, ami december 31-ig megérkezik a pénztárhoz. Év végén ezért érdemes néhány nappal korábban utalni.',
          'A visszatérítést az SZJA-bevallásban kell kérni – ellenőrizze, hogy a pénztár adatai szerepelnek-e a bevallási tervezetben.',
        ],
      },
      {
        heading: 'Számolja ki a saját összegét',
        paragraphs: [
          'A nyugdíj oldalon lévő kalkulátorral egy csúszkával megnézheti, a havi befizetése után mennyi visszatérítés jár, és hány százalékát használja ki a keretnek.',
          'Ha most kezdene, vagy nem tudja, melyik pénztár illik Önhöz, szívesen összehasonlítom a lehetőségeket.',
        ],
      },
    ],
  },
  {
    slug: 'kgfb-evfordulo-valtas',
    seoTitle: 'Kötelező biztosítás évfordulója és váltás',
    seoDescription:
      'A kötelező biztosítás felmondásának legalább 30 nappal az időszak utolsó napja előtt be kell érkeznie. Mutatom, mikor lépjen, és mire figyeljen.',
    title: 'Kötelező biztosítás évfordulója: így válthat időben',
    excerpt:
      'A kötelező gépjármű-felelősségbiztosítást évente egyszer, az évforduló előtt lehet felmondani. Ha lekési a határidőt, a szerződése a következő évre közölt díjjal folytatódik. Mutatom, mikor kell lépnie.',
    date: '2026-11-24',
    readingMinutes: 3,
    category: 'Gépjármű',
    image: { src: 'images/blog-kgfb-csalad-auto.jpg', alt: 'Család utazik együtt egy autóban' },
    service: { path: 'gepjarmu-biztositas', label: 'Gépjármű-biztosítás', interest: 'auto' },
    sections: [
      {
        paragraphs: [
          'A kötelező biztosítás díja évről évre változhat, és gyakran előfordul, hogy egy másik biztosító kedvezőbb ajánlatot ad ugyanarra az autóra. Váltani azonban általában csak évente egyszer lehet, és a határidő szigorú.',
        ],
      },
      {
        heading: 'Mikor van az évforduló?',
        paragraphs: [
          'Az évforduló a szerződés kockázatviselésének kezdetéhez igazodik – vagyis ahhoz a naphoz, amelytől a mostani biztosítása él. Ha például március 14-én indult, a biztosítási időszak utolsó napja március 13., és az új szerződés március 14-én indulhat. Ez nem mindig január 1., és nem is feltétlenül az autó vásárlásának napja. A kötvényén vagy a díjértesítőn megtalálja.',
        ],
      },
      {
        heading: 'Meddig kell felmondani?',
        paragraphs: [
          `A felmondásnak legalább ${kgfb.noticeDays} nappal a biztosítási időszak utolsó napja előtt be kell érkeznie a biztosítóhoz. Ha a szerződés január 1-jén indult, ez december 1. Nem az elküldés napja számít, hanem a beérkezésé – ezért érdemes néhány nap tartalékkal számolni.`,
          'Ha lekési, a szerződés a régi biztosítónál folytatódik a következő évfordulóig, a következő évre közölt díjjal.',
        ],
      },
      {
        heading: 'Hogyan érdemes készülni?',
        bullets: [
          'Nézze meg a díjértesítőt: a biztosító az évforduló előtt elküldi a következő évi díjat.',
          'Kérjen összehasonlítást még a határidő előtt – több biztosító ajánlatát egyszerre átnézem Önnel.',
          'Ne csak a díjat nézze: az asszisztencia, a szélvédő- vagy a casco-kiegészítés is számíthat.',
        ],
      },
      {
        heading: 'Kérjen ingyenes emlékeztetőt',
        paragraphs: [
          `A gépjármű-biztosítás oldalon megadhatja a kockázatviselés kezdetét: kiszámolom az évfordulót és a határidőt, és kérésére e-mailben szólok ${kgfb.reminderLeadDays} nappal az évforduló előtt, hogy legyen ideje dönteni.`,
        ],
      },
    ],
  },
  {
    slug: 'alulbiztositas-lakasbiztositas',
    seoTitle: 'Alulbiztosítás a lakásbiztosításnál',
    seoDescription:
      'Ha a lakásbiztosításban szereplő érték régi, kár esetén a biztosító csak arányosan téríthet. Elmondom, hogyan veheti észre, és mit ellenőrizzen.',
    title: 'Alulbiztosítás: amikor a biztosító kevesebbet fizet, mint amennyibe a kár kerül',
    excerpt:
      'Ha a lakásbiztosításban szereplő érték régi, egy kárnál a biztosító csak arányosan téríthet. Elmondom, hogyan veheti észre, és mit érdemes ellenőrizni.',
    date: '2026-10-28',
    readingMinutes: 4,
    category: 'Lakásbiztosítás',
    image: { src: 'images/blog-alulbiztositas-otthon.jpg', alt: 'Fiatal család a nappalijuk szőnyegén' },
    service: { path: 'lakas-vagyonbiztositas', label: 'Lakás- és vagyonbiztosítás', interest: 'lakas' },
    sections: [
      {
        paragraphs: [
          'Sok lakásbiztosítást évekkel ezelőtt kötöttek, és azóta senki nem nézett rá. Közben az építőanyagok és a munkadíjak drágultak, a lakást felújították, új bútorok és gépek kerültek bele. Ilyenkor könnyen előfordul, hogy a szerződésben szereplő érték már kevés.',
        ],
      },
      {
        heading: 'Mi az alulbiztosítás?',
        paragraphs: [
          'Akkor beszélünk alulbiztosításról, ha a szerződésben megadott biztosítási összeg alacsonyabb, mint amennyibe az ingatlan újjáépítése vagy az ingóságok pótlása valójában kerülne.',
          'Sok szerződés ilyenkor arányos kártérítést alkalmaz: ha a lakás csak a valódi érték felére van biztosítva, egy kárnál a biztosító is csak a kár egy részét téríti meg – akkor is, ha a kár jóval kisebb a biztosítási összegnél. A pontos szabályok szerződésenként eltérnek.',
        ],
      },
      {
        heading: 'Mikor érdemes átnézni a szerződést?',
        bullets: [
          'Ha a szerződés öt évnél régebbi, és azóta nem módosította.',
          'Felújítás, bővítés, új nyílászárók, burkolat vagy fűtés után.',
          'Ha drágább műszaki cikkeket, bútorokat vásárolt.',
          'Ha a biztosító nem követi automatikusan az árak változását (indexálás).',
        ],
      },
      {
        heading: 'Mit nézünk meg együtt?',
        paragraphs: [
          'Átnézzük a biztosítási összeget, a fedezeteket (például vihar, beázás, csőtörés, betörés), az önrészt és a kizárásokat. Ha kell, több biztosító ajánlatát is összehasonlítom, hogy a díj és a védelem egyensúlyban legyen.',
        ],
      },
    ],
  },
  {
    slug: 'egeszsegpenztar-mire-hasznalhato',
    seoTitle: 'Egészségpénztár: mire használhatja?',
    seoDescription:
      'Szemüveg, gyógyszer, magánorvos adókedvezménnyel, akár a családja számára is: mire használható az egészségpénztár, és mire figyeljen.',
    title: 'Egészségpénztár: mire használhatja, és miért éri meg?',
    excerpt:
      'Az egészségpénztárral adókedvezménnyel tehet félre szemüvegre, gyógyszerre vagy magánorvosra – akár a családja számára is. Összefoglalom, mire figyeljen.',
    date: '2026-09-30',
    readingMinutes: 3,
    category: 'Egészségpénztár',
    image: { src: 'images/blog-egeszsegpenztar-patika.jpg', alt: 'Idősebb nő egy patikában, a gyógyszerész segít neki választani' },
    service: { path: 'egeszsegpenztar', label: 'Egészségpénztár', interest: 'egeszseg' },
    sections: [
      {
        paragraphs: [
          'Az egészségpénztár olyan számla, amelyre rendszeresen vagy alkalmanként befizethet, és az összegből egészségügyi kiadásokat fizethet. Előnye, hogy a befizetés után adó-visszatérítés jár, és sok munkáltató is hozzájárul.',
        ],
      },
      {
        heading: 'Mire fizethet belőle?',
        bullets: [
          'Gyógyszerek, gyógyászati segédeszközök, szemüveg és kontaktlencse.',
          'Magánorvosi vizsgálatok, fogászat, szűrővizsgálatok.',
          'Egyes egészségmegőrző szolgáltatások – a pontos lista pénztáranként eltér.',
        ],
      },
      {
        heading: 'Adó-visszatérítés',
        paragraphs: [
          `A befizetés ${pension.rate * 100}%-a visszajár az SZJA-ból, a nyugdíj- és önsegélyező pénztárral közös keretben, évente legfeljebb ${huf(pension.annualCap)}. A visszatérítés a pénztári számlára érkezik, és ugyanúgy egészségügyi kiadásokra használhatja.`,
        ],
      },
      {
        heading: 'A családja is használhatja',
        paragraphs: [
          'A közeli hozzátartozóit – például házastársát, gyermekét – felveheti a számlájához, így az ő kiadásaikat is fizetheti belőle.',
          'Ha szeretné tudni, melyik pénztár milyen szolgáltatásokat és díjakat kínál, szívesen összehasonlítom Önnek.',
        ],
      },
    ],
  },
];

export const blogPostBySlug = (slug: string) => BLOG_POSTS.find((p) => p.slug === slug);
