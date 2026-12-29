import { CONTACT } from '../../core/site';

/**
 * A jogi oldalak tartalma. Szerkezet: design/canvas-source/Impresszum.dc.html (kártyák, címke–érték sorok).
 * A [ ] jelölésű értékek hiányzó adatok (CLAUDE.md – „Még hiányzó adatok”): Balázstól, illetve jogi
 * átnézés után kerülnek be. TODO: élesítés előtt az adatkezelési és a közvetítői tájékoztató szövegét
 * jogásszal / a megbízóval jóvá kell hagyatni.
 */
export interface LegalRow {
  label: string;
  value: string;
  href?: string;
}

export interface LegalSection {
  title: string;
  rows?: readonly LegalRow[];
  paragraphs?: readonly string[];
  bullets?: readonly string[];
}

export interface LegalContent {
  lead?: string;
  sections: readonly LegalSection[];
}

const phoneRow: LegalRow = { label: 'Telefon', value: CONTACT.phoneDisplay, href: CONTACT.phoneHref };
const emailRow: LegalRow = { label: 'E-mail', value: CONTACT.email, href: `mailto:${CONTACT.email}` };

export const LEGAL_CONTENT: Record<string, LegalContent> = {
  impresszum: {
    sections: [
      {
        title: 'A szolgáltató adatai',
        rows: [
          { label: 'Név', value: 'Babarczi Balázs EV' },
          // TODO: a székhely közzétételét Balázzsal megerősíteni (a dizájnban szerepel).
          { label: 'Székhely', value: '6729 Szeged, Tücsök u. 55.' },
          { label: 'Adószám', value: '[ ]' },
          { label: 'Nyilvántartási szám', value: '[ ]' },
          phoneRow,
          emailRow,
        ],
      },
      {
        title: 'Biztosításközvetítői adatok',
        rows: [
          { label: 'Tevékenység', value: '[a megbízóval fennálló jogviszony pontos megnevezése]' },
          { label: 'MNB-regiszterszám', value: '[ ]' },
          { label: 'Nyilvántartás ellenőrzése', value: 'apps.mnb.hu/regiszter', href: 'https://apps.mnb.hu/regiszter' },
          { label: 'Felügyeleti hatóság', value: 'Magyar Nemzeti Bank' },
          { label: 'Panaszkezelés', value: '[link a panaszkezelési oldalra]' },
        ],
      },
      {
        title: 'Tárhelyszolgáltató',
        rows: [
          { label: 'Név', value: '[ ]' },
          { label: 'Cím', value: '[ ]' },
          { label: 'Elérhetőség', value: '[ ]' },
        ],
      },
      {
        title: 'Szerzői jogok',
        rows: [
          { label: 'Tartalom', value: 'Az oldal szövegei és Babarczi Balázs fotója a szolgáltató tulajdonát képezik.' },
          { label: 'Képek', value: 'Egyes fotók a Pexels, az Unsplash és a Pixabay ingyenes licence alapján szerepelnek.' },
          { label: 'Webdesign és fejlesztés', value: 'Rocket Web · [elérhetőség / weboldal]' },
        ],
      },
    ],
  },

  adatkezeles: {
    lead: 'Ez a tájékoztató leírja, milyen személyes adatokat kezelek a weboldalon keresztül, milyen célból, és milyen jogai vannak.',
    sections: [
      {
        title: 'Az adatkezelő',
        rows: [{ label: 'Név', value: 'Babarczi Balázs EV' }, { label: 'Székhely', value: '[ ]' }, phoneRow, emailRow],
      },
      {
        title: 'Milyen adatokat kezelek?',
        rows: [
          {
            label: 'Visszahívás-kérés',
            value: 'Név, telefonszám, e-mail-cím (nem kötelező), érdeklődési terület és üzenet – a kapcsolatfelvétel és a visszahívás céljából, az Ön hozzájárulása alapján.',
          },
          {
            label: 'Hírlevél',
            value: 'E-mail-cím – a hírlevél küldéséhez, az Ön hozzájárulása alapján, megerősítő e-maillel (double opt-in). A hozzájárulás igazolásához a feliratkozás és a megerősítés időpontját, valamint az elfogadott szöveg változatát is tárolom; ugyanez érvényes a KGFB-emlékeztetőre.',
          },
          {
            label: 'KGFB-emlékeztető',
            value: 'Név, e-mail-cím, a kötelező biztosítás kezdete és a kiszámolt dátumok – az évforduló előtti emlékeztető küldéséhez, az Ön hozzájárulása alapján.',
          },
          {
            label: 'Megőrzési idő',
            value:
              'Visszahívás-kérés: a weboldal adatbázisban nem tárolja, e-mailben érkezik hozzám, és [ ] után törlöm; a levelezőrendszer átmeneti tárhelyéről a továbbítás után, hiba esetén legfeljebb 7 nap múlva törlődik. Hírlevél: a leiratkozásig. KGFB-emlékeztető: az emlékeztető kiküldéséig, utána automatikusan törlődik. Meg nem erősített feliratkozás: 7 nap után lejár, és ezt követően, jellemzően néhány napon belül automatikusan törlődik.',
          },
          {
            label: 'Látogatottság-mérés',
            value:
              'A megnyitott oldalak, a hivatkozó oldal, a böngésző és az eszköz típusa, a hozzávetőleges hely (ország, régió, város), valamint az, hogy hívás-, WhatsApp- vagy e-mail-linkre kattintott, illetve űrlapot küldött-e – sütik nélkül, az űrlapokba írt adatok nélkül. Az IP-címet a szolgáltató a kérés kiszolgálásához és a látogatások megkülönböztetéséhez dolgozza fel, a statisztikában nem tárolja, de az üzemeltetési és biztonsági naplóiban szerepelhet. Célja a weboldal fejlesztése, a statisztika megőrzési ideje 6 hónap. [Jogalap: jogos érdek – jogi átnézéskor megerősítendő]',
          },
          {
            label: 'Visszaélések kiszűrése',
            value:
              'Az űrlapok túlterhelése elleni védelemhez az IP-cím egyirányúan kódolt (hash) változatát körülbelül 1 óráig használjuk, ezt követően jellemzően néhány napon belül automatikusan törlődik.',
          },
        ],
      },
      {
        title: 'Adatfeldolgozók',
        rows: [
          {
            label: 'Amazon Web Services EMEA SARL',
            value:
              'Tárhely, e-mailek küldése és fogadása, a feliratkozások tárolása. Az adatokat az Európai Unióban (Frankfurt) tároljuk. [Székhely: Luxemburg – ellenőrizendő; adatfeldolgozói feltételek linkje]',
          },
          { label: 'Google (Gmail)', value: 'Az info@ címre érkező levelek az én Gmail-postafiókomba kerülnek. [ellenőrizendő]' },
          {
            label: 'Umami Software, Inc.',
            value:
              'Látogatottság-mérés (Umami Cloud). Székhely: 28 Geary St, Suite 650 #243, San Francisco, Kalifornia, Egyesült Államok. Egyes adatokat (például az üzemeltetési naplókat) az Európai Unión kívül is feldolgozhat, az adattovábbítás alapja az Európai Bizottság általános szerződési feltételei. [A statisztika tárolási helye: EU – ellenőrizendő]',
          },
          { label: 'Domainregisztrátor', value: '[ ]' },
        ],
      },
      {
        title: 'Az Ön jogai',
        paragraphs: ['Az adatkezeléssel kapcsolatban bármikor kérheti:'],
        bullets: [
          'hozzáférést a személyes adataihoz,',
          'az adatai helyesbítését vagy törlését,',
          'az adatkezelés korlátozását,',
          'az adathordozhatóságot,',
          'és tiltakozhat az adatkezelés ellen.',
          'A hozzájárulását bármikor visszavonhatja – a hírlevélről minden levél alján leiratkozhat.',
        ],
      },
      {
        title: 'Jogorvoslat',
        paragraphs: [
          `Kérését az ${CONTACT.email} címen jelezheti, és legfeljebb egy hónapon belül válaszolok.`,
          'Panaszával a Nemzeti Adatvédelmi és Információszabadság Hatósághoz (NAIH) fordulhat, vagy bírósághoz is fordulhat.',
        ],
        rows: [{ label: 'NAIH', value: 'naih.hu', href: 'https://naih.hu' }],
      },
    ],
  },

  panaszkezeles: {
    lead: 'Ha elégedetlen a szolgáltatásommal, kérem, jelezze – igyekszem gyorsan és tisztességesen rendezni.',
    sections: [
      {
        title: 'Panasz bejelentése',
        rows: [phoneRow, emailRow, { label: 'Panaszkezelési szabályzat', value: '[link a panaszkezelési oldalra]' }],
      },
      {
        title: 'Ha nem sikerül megegyezni',
        paragraphs: [
          'A Magyar Nemzeti Bank mellett működő Pénzügyi Békéltető Testülethez, illetve a Magyar Nemzeti Bank fogyasztóvédelmi eljárásában is jogorvoslatot kérhet. [A panaszkezelési szabályzat szerint pontosítandó.]',
        ],
        rows: [{ label: 'Felügyeleti hatóság', value: 'Magyar Nemzeti Bank' }],
      },
    ],
  },

  sutik: {
    lead: 'Ez a weboldal nem használ hirdetési vagy követő sütiket, ezért nem kérünk sütikhez hozzájárulást.',
    sections: [
      {
        title: 'Amit a weboldal használ',
        rows: [
          { label: 'Látogatottság-mérés', value: 'Umami – sütiket nem használ. Részletek az adatkezelési tájékoztatóban.' },
          {
            label: 'Spamvédelem',
            value: 'Rejtett csapdamező és kérésszám-korlátozás az űrlapokon – sütit nem használ.',
          },
        ],
      },
      {
        title: 'Ha ez változik',
        paragraphs: [
          'Ha a jövőben a weboldal hozzájáruláshoz kötött sütiket használna (például hirdetésméréshez), előtte itt és egy sütibeállító ablakban kérjük az Ön hozzájárulását.',
        ],
      },
    ],
  },

  'kozvetitoi-tajekoztato': {
    lead: 'A biztosításközvetítői tevékenységre vonatkozó, jogszabály szerint kötelező tájékoztatás.',
    sections: [
      {
        title: 'A közvetítő',
        rows: [
          { label: 'Név', value: 'Babarczi Balázs EV' },
          { label: 'Jogállás', value: '[a megbízóval fennálló jogviszony pontos megnevezése]' },
          { label: 'MNB-regiszterszám', value: '[ ]' },
          { label: 'Nyilvántartás ellenőrzése', value: 'apps.mnb.hu/regiszter', href: 'https://apps.mnb.hu/regiszter' },
          { label: 'Felügyeleti hatóság', value: 'Magyar Nemzeti Bank' },
        ],
      },
      {
        title: 'Díjazás',
        paragraphs: [
          'A tanácsadás Önnek díjtalan. Ha Ön szerződést köt, a biztosító vagy a bank fizet nekem jutalékot. [Pontosítandó a megbízó tájékoztatója szerint.]',
        ],
      },
      {
        title: 'Partnerek',
        paragraphs: ['[Azoknak a biztosítóknak és pénzügyi intézményeknek a listája, amelyek termékeit közvetítem – az aktuális partnerlista alapján.]'],
      },
    ],
  },
};
