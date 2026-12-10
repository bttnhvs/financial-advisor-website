/**
 * A 9 szolgáltatásoldal tartalma – forrás: design/pages/02–10-*.html
 * (a dizájnból szkripttel kinyerve, kézzel ne térjen el tőle).
 * A sablonszövegek (szekciócímek, lépések, CTA) a ServicePage komponensben vannak.
 */
import type { ServiceContent } from './service.model';

export const SERVICE_CONTENT: readonly ServiceContent[] = [
  {
    slug: 'lakas-vagyonbiztositas',
    group: 'private',
    interestId: 'lakas',
    title: 'Lakás- és vagyonbiztosítás',
    lead: 'Az otthona a legnagyobb értéke. Segítek olyan lakásbiztosítást választani, ami valóban fedezi, amire szüksége van – és nem fizet feleslegesen.',
    image: { src: 'images/lakas-kulcsatadas.jpg', alt: 'Kulcsátadás új otthonban' },
    audience: [
      { title: 'Most vett lakást', text: 'Az új otthonhoz a hitelező bank is kérhet biztosítást.' },
      { title: 'Felújított', text: 'A régi szerződés gyakran már nem fedezi az új értéket.' },
      { title: 'Albérletben él', text: 'Ingóságbiztosítással a saját holmija is védve van.' },
      { title: 'Régi szerződése van', text: 'Évek óta nem nézte át? Lehet, hogy jobb ajánlat is van.' },
    ],
    watchOut: [
      'Milyen értékre szól a biztosítás – az épület és az ingóság külön is számít.',
      'Mely károkat fedezi: tűz, vihar, csőtörés, betörés, üvegtörés.',
      'Van-e felelősségbiztosítás, ha például Ön áztatja el a szomszédot.',
      'Mekkora az önrész, és vannak-e kizárások.',
      'Mennyi a díj, és mikor lehet felmondani vagy váltani.',
    ],
    faq: [
      {
        q: 'Mikor érdemes átnézni a lakásbiztosítást?',
        a: 'Felújítás, nagyobb vásárlás vagy költözés után mindenképp, de évente egyszer akkor is érdemes ránézni.',
      },
      {
        q: 'Albérlőként is köthetek biztosítást?',
        a: 'Igen, ingóságbiztosítással a saját tárgyai és a felelősségbiztosítás is védhető.',
      },
      {
        q: 'Mi kell az ajánlatkéréshez?',
        a: 'Az ingatlan alapadatai (címe, mérete, építési éve), és ha van, a jelenlegi szerződés.',
      },
    ],
    related: ['hitel', 'elet-balesetbiztositas', 'tarsashaz-biztositas'],
  },
  {
    slug: 'gepjarmu-biztositas',
    group: 'private',
    interestId: 'auto',
    title: 'Gépjármű-biztosítás',
    lead: 'Kötelező (KGFB) és CASCO – összehasonlítom az ajánlatokat, és szólok, amikor érdemes váltani.',
    image: { src: 'images/gepjarmu-autoszalon.jpg', alt: 'Ügyfelek egy autókereskedésben' },
    feature: 'kgfb-reminder',
    audience: [
      { title: 'Új vagy használt autót vett', text: 'Az átírással együtt új kötelező biztosítás is kell.' },
      { title: 'Évfordulója közeleg', text: 'A felmondásnak legalább 30 nappal előtte be kell érkeznie.' },
      { title: 'Új autója van', text: 'CASCO-val a saját autója kárai is fedezhetők.' },
      { title: 'Céges autót használ', text: 'Flottás és vállalati megoldásokban is segítek.' },
    ],
    watchOut: [
      'A kötelező gépjármű-felelősségbiztosítás minden üzembentartónak kötelező.',
      'Váltani a biztosítási évfordulón lehet; a felmondásnak legalább 30 nappal előtte meg kell érkeznie a biztosítóhoz.',
      'A CASCO a saját autóban keletkezett károkat is fedezheti.',
      'Érdemes összevetni az önrészt, az asszisztenciát és a csereautó-szolgáltatást.',
      'A bonus-malus besorolás befolyásolja a díjat.',
    ],
    faq: [
      {
        q: 'Mikor válthatok kötelezőt?',
        a: 'A biztosítási évfordulón. A régi szerződés felmondásának legalább 30 nappal előtte meg kell érkeznie a biztosítóhoz.',
      },
      {
        q: 'Megéri CASCO-t kötni?',
        a: 'Új vagy értékesebb autónál általában igen – átbeszéljük, mennyibe kerülne és mit fedezne.',
      },
      { q: 'Mi kell az ajánlathoz?', a: 'A forgalmi engedély adatai és a jelenlegi bonus-malus besorolás.' },
    ],
    related: ['lakas-vagyonbiztositas', 'elet-balesetbiztositas', 'vallalkozasoknak'],
  },
  {
    slug: 'elet-balesetbiztositas',
    group: 'private',
    interestId: 'egyeb',
    title: 'Élet- és balesetbiztosítás',
    lead: 'Ha Önnel történne valami, a családja anyagi biztonsága ne kerüljön veszélybe. Segítek megtalálni a megfelelő védelmet.',
    image: { src: 'images/elet-csalad.jpg', alt: 'Család sétál együtt' },
    audience: [
      { title: 'Családot alapít', text: 'A gyerekek mellett az anyagi biztonság még fontosabb.' },
      { title: 'Hitelt vett fel', text: 'A biztosítás segíthet, ha Ön nem tudná fizetni a részleteket.' },
      { title: 'Egyéni vállalkozó', text: 'Betegség vagy baleset esetén kiesik a jövedelme.' },
      { title: 'Aktív sportoló', text: 'Balesetbiztosítással a sérülések költségei is fedezhetők.' },
    ],
    watchOut: [
      'Mekkora összegre van szüksége a családnak, ha Ön kiesne.',
      'Haláleseti, rokkantsági, kórházi és baleseti fedezetek – mire van valóban szükség.',
      'Kockázati vagy megtakarítással kombinált életbiztosítás.',
      'Milyen várakozási idők és kizárások vannak.',
      'Hogyan illeszkedik a meglévő hiteleihez és megtakarításaihoz.',
    ],
    faq: [
      {
        q: 'Mennyibe kerül egy életbiztosítás?',
        a: 'A díj függ az életkortól, az egészségi állapottól és a választott fedezetektől – a konzultáción konkrét ajánlatot kap.',
      },
      { q: 'Kell orvosi vizsgálat?', a: 'Biztosítótól és összegtől függ; sokszor elég egy egészségi nyilatkozat.' },
      { q: 'Összeköthető megtakarítással?', a: 'Igen, vannak megtakarítással kombinált konstrukciók is.' },
    ],
    related: ['megtakaritas', 'hitel', 'egeszsegpenztar'],
  },
  {
    slug: 'megtakaritas',
    group: 'private',
    interestId: 'megtakaritas',
    title: 'Megtakarítások',
    lead: 'Rendszeres vagy egyszeri megtakarítás, gyermekjövő, vagyonépítés – a céljaihoz és a kockázatvállalásához igazítva.',
    image: { src: 'images/megtakaritas-malacpersely.jpg', alt: 'Malacpersely érmékkel' },
    audience: [
      { title: 'Gyermeke jövőjére gyűjt', text: 'Tanulás, első lakás, jogosítvány – időben kezdve könnyebb.' },
      { title: 'Tartalékot építene', text: 'Egy biztonsági tartalék nyugodtabbá teszi a mindennapokat.' },
      { title: 'Nagyobb célja van', text: 'Lakás, autó, utazás – tervezhető lépésekben.' },
      { title: 'Egyszeri összeget fektetne be', text: 'Örökség, végkielégítés, eladásból származó pénz.' },
    ],
    watchOut: [
      'Mi a cél, és mennyi idő múlva lesz szüksége a pénzre.',
      'Mennyi kockázatot vállal – a hozam és a kockázat együtt jár.',
      'Milyen költségekkel jár a megtakarítás.',
      'Jár-e hozzá állami támogatás vagy adókedvezmény.',
      'Hozzáfér-e a pénzéhez idő előtt, és mi történik ilyenkor.',
    ],
    faq: [
      {
        q: 'Mennyivel érdemes elkezdeni?',
        a: 'Már kisebb havi összeggel is el lehet kezdeni – a fontos a rendszeresség.',
      },
      {
        q: 'Mi a különbség a megtakarítás és a befektetés között?',
        a: 'A konzultáción érthetően elmagyarázom, melyik mire jó, és mi illik az Ön céljaihoz.',
      },
      {
        q: 'Van adókedvezmény?',
        a: 'Egyes nyugdíjcélú megtakarításoknál igen – erről a Nyugdíjcélú megoldások oldalon olvashat.',
      },
    ],
    related: ['nyugdij', 'elet-balesetbiztositas', 'egeszsegpenztar'],
  },
  {
    slug: 'nyugdij',
    group: 'private',
    interestId: 'nyugdij',
    title: 'Nyugdíjcélú megoldások',
    lead: 'Önkéntes nyugdíjpénztár, nyugdíjbiztosítás, nyugdíj-előtakarékossági számla – állami adójóváírással.',
    image: { src: 'images/nyugdij-konzultacio.jpg', alt: 'Pénzügyi terv átbeszélése' },
    feature: 'tax-calculator',
    audience: [
      { title: 'Most kezd el gyűjteni', text: 'Minél korábban kezdi, annál többet dolgozik a pénze.' },
      { title: 'Adó-visszatérítést szeretne', text: 'A befizetések után 20% adójóváírás járhat.' },
      { title: 'Kiegészítené az állami nyugdíjat', text: 'Az öngondoskodás a jövőbeli életszínvonal kulcsa.' },
      { title: 'Már van pénztártagsága', text: 'Átnézzük, hogy jól használja-e ki a lehetőségeit.' },
    ],
    watchOut: [
      'Önkéntes nyugdíjpénztár: évente legfeljebb 150 000 Ft adó-visszatérítés, ehhez 750 000 Ft befizetés kell; a keret közös az egészség- és önsegélyező pénztárral.',
      'Nyugdíjbiztosítás: évente legfeljebb 130 000 Ft adójóváírás.',
      'Nyugdíj-előtakarékossági számla: évente legfeljebb 100 000 Ft adójóváírás.',
      'A nyugdíjpénztárnál az első tíz év várakozási idő.',
      'A korai kivétnek következményei lehetnek – ezt is átbeszéljük.',
    ],
    faq: [
      {
        q: 'Mennyi adó-visszatérítést kaphatok?',
        a: 'A befizetések 20%-át, a formától függő éves felső határig (nyugdíjpénztárnál 150 000 Ft).',
      },
      {
        q: 'Kell év végéig befizetnem?',
        a: 'Az adott évi befizetések után jár a visszatérítés, ezért az év végi befizetés is számít.',
      },
      {
        q: 'Melyik forma jó nekem?',
        a: 'Ez az életkorától, céljaitól és a meglévő megtakarításaitól függ – erre van a konzultáció.',
      },
    ],
    related: ['egeszsegpenztar', 'megtakaritas', 'elet-balesetbiztositas'],
  },
  {
    slug: 'egeszsegpenztar',
    group: 'private',
    interestId: 'egeszseg',
    title: 'Egészségpénztár',
    lead: 'Gyógyszerek, szűrések, szemüveg, magánorvos – a pénztári egyenlegből, és a befizetések után adó-visszatérítés is járhat.',
    image: { src: 'images/egeszsegpenztar-orvos.jpg', alt: 'Orvosi konzultáció' },
    audience: [
      { title: 'Rendszeresen vásárol gyógyszert', text: 'A pénztári kártyával a patikában is fizethet.' },
      { title: 'Magánorvoshoz jár', text: 'A szolgáltatások egy része pénztári egyenlegből fizethető.' },
      { title: 'Szemüveget, kontaktlencsét hord', text: 'Ezek is elszámolhatók a pénztárban.' },
      { title: 'Adót csökkentene', text: 'A befizetések után 20% adójóváírás járhat.' },
    ],
    watchOut: [
      'A befizetések után 20% adó-visszatérítés járhat, évente legfeljebb 150 000 Ft.',
      'Ez a keret közös az önkéntes nyugdíjpénztáréval.',
      'Mire költhető a pénztári egyenleg – ezt pénztáranként érdemes megnézni.',
      'Milyen költségei vannak a pénztárnak.',
      'Hogyan működik a pénztári kártya.',
    ],
    faq: [
      {
        q: 'Mire költhetem az egyenleget?',
        a: 'Többek között gyógyszerre, gyógyászati segédeszközre, szemüvegre és egyes egészségügyi szolgáltatásokra – a pontos listát pénztáranként megnézzük.',
      },
      {
        q: 'Van nyugdíjpénztárom is. Kaphatok kétszer visszatérítést?',
        a: 'Nem, a 150 000 Ft-os éves keret a kettőre együtt vonatkozik.',
      },
      { q: 'Mennyit érdemes befizetni?', a: 'Ez a várható egészségügyi kiadásaitól függ – együtt kiszámoljuk.' },
    ],
    related: ['nyugdij', 'elet-balesetbiztositas', 'megtakaritas'],
  },
  {
    slug: 'hitel',
    group: 'private',
    interestId: 'hitel',
    title: 'Hitelek',
    lead: 'Lakáshitel, személyi kölcsön, állami támogatású konstrukciók – több bank ajánlatát átnézzük együtt.',
    image: { src: 'images/hitel-kulcs.jpg', alt: 'Pár kulcsot tart' },
    audience: [
      { title: 'Lakást venne', text: 'Megnézzük, mekkora hitelre lehet jogosult, és melyik bank ajánlata a legjobb.' },
      { title: 'Felújítana', text: 'Felújítási hitel vagy támogatás is szóba jöhet.' },
      { title: 'Kiváltaná a régi hitelét', text: 'Egy jobb kamatú hitellel csökkenthető a havi törlesztő.' },
      { title: 'Állami támogatást keres', text: 'Megnézzük, milyen támogatásokra jogosult.' },
    ],
    watchOut: [
      'Mekkora önerő kell, és mennyi a havi törlesztőrészlet.',
      'Fix vagy változó kamat – melyik illik Önhöz.',
      'A THM és a teljes visszafizetendő összeg többet mond, mint a kamat.',
      'Milyen dokumentumok kellenek az igényléshez.',
      'Milyen állami támogatásokra lehet jogosult.',
    ],
    faq: [
      { q: 'Kerül valamibe a hiteltanácsadás?', a: '[Balázs adja meg.]' },
      {
        q: 'Mennyi idő a hiteligénylés?',
        a: 'Banktól és konstrukciótól függ – a folyamat elején megbeszéljük az ütemezést.',
      },
      {
        q: 'Kell már kiválasztott ingatlan?',
        a: 'Nem, előzetes hitelbírálattal már előtte megnézhető, mekkora összeg lehetséges.',
      },
    ],
    related: ['lakas-vagyonbiztositas', 'elet-balesetbiztositas', 'megtakaritas'],
  },
  {
    slug: 'vallalkozasoknak',
    group: 'business',
    interestId: 'vallalati',
    title: 'Vállalkozásoknak',
    lead: 'Vállalati bankszámla, hitel és vállalati biztosítások – egy kapcsolattartó a cég pénzügyeihez.',
    image: { src: 'images/vallalkozasok-csapat.jpg', alt: 'Csapatmegbeszélés' },
    audience: [
      { title: 'Most indítja a vállalkozását', text: 'Számlanyitás, biztosítás, első lépések.' },
      { title: 'Fejlesztene, beruházna', text: 'Beruházási hitel vagy támogatott konstrukció.' },
      { title: 'Drágának tartja a bankszámláját', text: 'Összehasonlítjuk a számlacsomagokat.' },
      { title: 'Védené a céget', text: 'Vagyon-, felelősség- és munkavállalói biztosítások.' },
    ],
    watchOut: [
      'A cég méretéhez és forgalmához illő számlacsomag.',
      'Beruházási és forgóeszközhitel, állami támogatású konstrukciók.',
      'Vagyon- és felelősségbiztosítás, munkavállalói juttatások.',
      'A szerződések rendszeres áttekintése.',
      'Egy kapcsolattartó, aki átlátja a teljes képet.',
    ],
    faq: [
      { q: 'Kis vállalkozással is foglalkozik?', a: 'Igen, egyéni vállalkozóktól a kis- és középvállalkozásokig.' },
      { q: 'Mennyi idő egy számlanyitás?', a: 'Banktól függ – a szükséges dokumentumokat előre összeszedjük.' },
      { q: 'Társasházakkal is foglalkozik?', a: 'Igen, erről a Társasház-biztosítás oldalon olvashat.' },
    ],
    related: ['tarsashaz-biztositas', 'hitel', 'elet-balesetbiztositas'],
  },
  {
    slug: 'tarsashaz-biztositas',
    group: 'business',
    interestId: 'tarsashaz',
    title: 'Társasház-biztosítás',
    lead: 'Átfogó védelem az épületnek és a lakóközösségnek – közös képviselőknek és lakóközösségeknek.',
    image: { src: 'images/tarsashaz.jpg', alt: 'Társasház' },
    audience: [
      { title: 'Közös képviselő', text: 'Segítek összehasonlítani az ajánlatokat a közgyűlés előtt.' },
      { title: 'Lakóközösség', text: 'Átnézzük, hogy a jelenlegi szerződés fedezi-e az épület értékét.' },
      { title: 'Felújítás után', text: 'A felújított épület értéke változhat.' },
      { title: 'Kár után', text: 'Ha a régi biztosító nem volt jó partner, váltunk.' },
    ],
    watchOut: [
      'Az épület valós újjáépítési értéke.',
      'Közös részek, lépcsőház, tető, gépészet fedezete.',
      'Felelősségbiztosítás a közösség számára.',
      'Önrész és kárrendezési gyakorlat.',
      'A közgyűlési döntéshez szükséges összehasonlítás.',
    ],
    faq: [
      { q: 'Ki köti meg a társasház-biztosítást?', a: 'Általában a közös képviselő, a közgyűlés döntése alapján.' },
      {
        q: 'Fedezi a lakások belső részét is?',
        a: 'Jellemzően a közös részeket és az épületszerkezetet – a lakás belső részére saját lakásbiztosítás kell.',
      },
      { q: 'Mikor érdemes váltani?', a: 'Évfordulón, vagy ha a feltételek, illetve a díj már nem megfelelőek.' },
    ],
    related: ['lakas-vagyonbiztositas', 'vallalkozasoknak', 'hitel'],
  },
];
