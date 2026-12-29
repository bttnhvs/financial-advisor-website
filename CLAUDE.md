# Babarczi Balázs – pénzügyi tanácsadó weboldal

Lead-generáló bemutatkozó weboldal Babarczi Balázs szegedi OVB-s pénzügyi tanácsadónak.
Készíti: **Rocket Web** (Bettina). A cél: új ügyfelek szerzése (visszahívás-kérés, hívás, WhatsApp, hírlevél, KGFB-emlékeztető).

A weboldal **magyar nyelvű**, az ügyfelet magázza („Ön”). Minden szöveg a `design/pages/` alatti HTML-fájlokból vehető át.

## Mi van ebben a mappában

| Útvonal | Tartalom |
|---|---|
| `design/pages/*.html` | A végleges többoldalas dizájn oldalanként, statikus HTML-ként, inline stílusokkal. Ez a **vizuális és szöveges referencia**: böngészőben megnyitható. Nem production kód, komponensekre kell bontani. |
| `design/canvas-source/` | A tervezővászon eredeti forrásfájljai (`MP_*` = többoldalas verzió, `Main`/`Green` = egyoldalas kék/zöld változat, `Urlap*` = űrlapváltozatok, `Logok*` = logótervek). Csak referencia. A `MP_*` fájlok végén lévő `<script type="text/x-dc">` blokk mutatja az interaktív logikát (űrlap, kalkulátor, emlékeztető). |
| `assets/images/` | A felhasznált képek (Pexels, Unsplash, Pixabay – ingyenes licenc). Élesítés előtt WebP-be konvertálni, több méretben. |
| `assets/logo.svg` | A pajzs logó (fehér pajzs, sötétkék keret, egymásba csúszó sötétkék és bordó „B”). |
| `docs/` | Ügyfélszerzési javaslatok Balázsnak (Word). |

Figma (ugyanez a dizájn): https://www.figma.com/design/l5YszXaoN0Mtl9nmIQ0fbs
Közös teendőlista Balázzsal (Google Docs): https://docs.google.com/document/d/1VPs34D8P5BMA2QCMLT1tavUQQjrgk_E0DA9k1vb-17o/edit

## Stack

**Alapelv: GDPR-szempontból a lehető legegyszerűbb, minimális számú szolgáltatóval.** Csak **AWS** (ami lehet, az `eu-central-1` Frankfurt régióban) + egy magyar **.hu domainregisztrátor**. Web3Forms, Brevo, Cloudflare (Pages, Turnstile) és Netlify **nem** kell.

- **Frontend:** **Angular** (legfrissebb), standalone komponensek, signals, új control flow (`@if`, `@for`), **SCSS**, design tokenek CSS custom propertyként (`:root`), nincs UI-könyvtár. **`@angular/ssr` statikus előrendereléssel** (`outputMode: 'static'`).
- **Tárhely:** **S3 + CloudFront** (Origin Access Control, a bucket nem publikus). ACM-tanúsítvány `us-east-1`-ben (a CloudFront csak ott fogadja el), DNS: **Route 53**. Biztonsági és gyorsítótár-fejlécek a CloudFronton / S3-objektumokon.
- **Backend:** néhány **Lambda-függvény sima TypeScriptben** (NestJS nélkül), **API Gateway HTTP API** mögött, a CloudFront `/api/*` útvonalán (azonos origin, nincs CORS). Kód: `server/`.
  - `contact` – visszahívás-űrlap → SES-levél az `info@babarczibalazs.hu` címre. **Nem tárol adatot.**
  - `subscribe` / `confirm` / `unsubscribe` – hírlevél double opt-innel, **DynamoDB**-ben (token, status, `confirmedAt` mint a hozzájárulás bizonyítéka, TTL a meg nem erősített sorokra). Leiratkozáskor a sor törlődik.
  - `kgfb-reminder` + `kgfb-send` – KGFB-emlékeztető (szintén megerősítéssel): **EventBridge Scheduler** időzíti az évforduló − 45 napra; kiküldés után a sor és az ütemezés törlődik.
  - `newsletter-send` – hírlevél kiküldése SES-szel a megerősített címekre (kézzel indítva).
  - `mail-forward` – az `info@` címre érkező leveleket SES receiving → S3 → Lambda továbbítja Balázs Gmailjére, utána törli.
- **E-mail:** **SES** (`eu-central-1`), DKIM + SPF (saját MAIL FROM aldomain) + DMARC.
- **Infra kódként:** **AWS CDK TypeScriptben** (`infra/`), **GitHub Actions** deploy OIDC-vel (nincs tárolt AWS-kulcs). Leírás: `infra/README.md`.
- **Biztonság:** least privilege IAM, rate limit (API Gateway throttling + IP-nkénti limit DynamoDB-ben, hash-elt IP-vel) + honeypot, **logba nem kerül személyes adat**, AWS Budgets riasztás.
- **Képek:** `NgOptimizedImage`, WebP, `loading="lazy"` a hajtás alatt (`npm run images`).
- **SEO:** route-onként `Title` + `Meta` (description, og:*), `sitemap.xml`, `robots.txt`, JSON-LD `FinancialService` / `LocalBusiness` (Szeged).
- **Analitika:** sütimentes **Umami**, ingyenes csomag (Bettina döntése) → nincs süti-banner. Bekapcsolás: `ANALYTICS` (`src/app/core/site.ts`); csak az éles buildben mér, az eseményekhez személyes adat nem kerül. Ha mégis GA/FB-pixel lesz, kötelező a hozzájárulás-kezelő banner.
- **Domain:** `babarczibalazs.hu` magyar regisztrátornál, a névszerverek a Route 53-ra mutatnak.
- Tesztek: a kalkulátor és az évforduló-számítás unit tesztje mindenképp (`ng test`); a Lambdák tesztjei: `npm run test:server`.
- **Helyi futtatás AWS nélkül:** `npm run local` → http://localhost:4300 – az éles build + helyi API (`server/local/dev-api.ts`): ugyanazok a kezelők, memóriában tárol, a leveleket a konzolra írja. Fejlesztői végpontok: `GET /api/_dev/outbox`, `GET /api/_dev/state`, `POST /api/_dev/send-reminders`.

## Design tokenek

Betűtípusok: **Manrope** (címek, 700–800), **Inter** (szövegtörzs, 400–600). Google Fonts, `display=swap`, ideálisan self-hostolva.

| Token | Érték | Használat |
|---|---|---|
| `--navy` | `#0B1F3A` | sötét szekciók, címek, lábléc, logó keret |
| `--primary` | `#0369A1` | linkek, elsődleges kék gombok, eyebrow feliratok |
| `--primary-hover` | `#075985` | |
| `--bordo` | `#A3244A` | fő CTA gombok, kiemelések, számozás |
| `--bordo-soft` | `#F8E1E8` | bordó címkék háttere (szöveg: `#7A1534`) |
| `--bg-light` | `#F5F8FF` | halványkék szekcióháttér |
| `--bg-mid` | `#E3ECFF` | űrlap, vélemények, kalkulátor szekció háttere |
| `--text` | `#0F172A` | szövegtörzs |
| `--muted` | `#475569` | másodlagos szöveg |
| `--border` | `#E2E8F0` / `#DCE7FA` | kártyák, inputok kerete |
| `--on-dark` | `#C7D6F2` | szöveg sötét háttéren |
| `--on-dark-accent` | `#8DB4FF` | eyebrow sötét háttéren |
| `--whatsapp` | `#25D366` | WhatsApp gomb |

Szekcióritmus a főoldalon (fentről): navy hero → fehér → `#F5F8FF` → navy → fehér → `#F5F8FF` → fehér (navy kártya) → `#E3ECFF` → fehér → `#F5F8FF` (GYIK) → `#E3ECFF` (kapcsolat) → navy lábléc.

Tartalom és fejléc: 1080 px tartalom + oldalsó padding `clamp(20px, 5vw, 64px)` (`--content-max: 1208px`; a régi dizájn és a Valentovics-oldal 1200 px-e közötti köztes szélesség, a fejléc ugyanott kezdődik és végződik, mint a tartalom – Bettina döntése; 6 kártyás rácsnál `--grid-max-cols: 3`), szekció padding ~88–96 px. Kártyák: 16–22 px lekerekítés. Gombok és inputok min. 44–52 px magasak (érintés). Akadálymentesség: WCAG AA kontraszt, minden képnek alt, label minden inputhoz, billentyűzettel kezelhető chipek.

## Oldaltérkép (route-ok)

| Route | Referencia |
|---|---|
| `/` | `01-fooldal.html` |
| `/lakas-vagyonbiztositas` | `02-…` |
| `/gepjarmu-biztositas` | `03-…` (KGFB-emlékeztetővel) |
| `/elet-balesetbiztositas` | `04-…` |
| `/megtakaritas` | `05-…` |
| `/nyugdij` | `06-…` (adó-visszatérítés kalkulátorral) |
| `/egeszsegpenztar` | `07-…` |
| `/hitel` | `08-…` (kiegészítve a lakossági bankszámlával – Bettina döntése) |
| `/vallalkozasoknak` | `09-…` |
| `/tarsashaz-biztositas` | `10-…` |
| `/vallalati-bankszamla-hitel`, `/vallalati-biztositas`, `/csoportos-balesetbiztositas`, `/biztositasi-szerzodes-audit`, `/adokedvezmeny-allami-tamogatas` | nincs dizájn – a szolgáltatásoldal-sablonnal (Bettina döntése); a szövegek Balázs jóváhagyására várnak |
| `/rolam` | `11-rolam.html` |
| `/kapcsolat` | `12-kapcsolat.html` |
| `/blog`, `/blog/{slug}` | nincs dizájn – Bettina döntése; tartalom: `src/app/pages/blog/blog.content.ts` (új bejegyzés a tömb elejére) |
| `/impresszum`, `/adatkezeles`, `/panaszkezeles`, `/sutik` | még nincs dizájn – egyszerű szövegoldal-sablon, adatok Balázstól |

## Közös elemek (komponensek)

- **„Fejlesztés alatt” csík** minden oldal tetején (`DEV_NOTICE`, `src/app/core/site.ts`) – Bettina döntése; **élesítéskor `null`-ra állítani**.
- **Fejléc** (egy sor, sticky): logó + „Babarczi Balázs / Pénzügyi tanácsadó · Szeged” (a főoldalra visz), menü: „Szolgáltatások ▾” lenyíló menü (két oszlop: Magánszemélyeknek 7 oldal, Vállalkozásoknak 6 oldal; a `/vallalkozasoknak` összefoglaló oldal nincs a menüben, kártyái a témák oldalaira visznek; egérrel rámutatva és kattintással nyílik, mobilon lenyitható alista), Rólam, Blog, Kapcsolat – a dizájntól eltérően, Bettina döntése; telefon gomb (`tel:+36303311106`), zöld WhatsApp ikon (`https://wa.me/36303311106`), bordó „Ingyenes konzultáció” CTA → `/kapcsolat` (a dizájnban kék, de a döntés: bordó). Mobilon hamburger menü.
- **Mobil alsó sáv** (≤768 px, fixed): „Hívás” (kék) + „WhatsApp” (zöld) gomb, `env(safe-area-inset-bottom)`.
- **Lábléc** (navy): tetején hírlevél-feliratkozás (e-mail + hozzájárulás checkbox + „Feliratkozom”), alatta logó, szolgáltatás-linkek (a fejléc menüjével azonos két csoport), elérhetőség, jogi linkek, „© Babarczi Balázs EV · Felügyeleti hatóság: Magyar Nemzeti Bank” (Szeged nélkül – Bettina döntése), és „A weboldalt készítette: RocketWeb” jelvény (türkiz négyzet rakéta ikonnal; aláhúzott felirat „↗” nyíllal, hogy látszódjon, hogy link; a Rocket Web oldalára visz, rámutatáskor az ottani görgetésjelző színei futnak végig rajta – Bettina döntése).
- **Szolgáltatásoldal sablon** (a 14 aloldal ugyanaz a szerkezet, más tartalommal): breadcrumb → split hero képpel → „Kinek ajánlom?” (4 kártya) → „Erre figyeljen” (5 pont) → „Hogyan segítek” (3 lépés) → GYIK (3 kérdés, `<details>`) → „Ez is érdekelheti” (3 kapcsolódó kártya) → sötét CTA sáv. Érdemes egy adatvezérelt `ServicePageComponent`-et írni, a tartalmat pedig oldalanként TS/JSON fájlba tenni.

## Főoldal szekciói

Hero (navy, statisztikák: 0 Ft, Kötelezettség nélkül, Több szolgáltató) → „Mi történik most az életében?” (6 élethelyzet-kártya linkekkel) → Magánszemélyeknek (6 képes kártya) → Vállalkozásoknak (navy) → Rólam (portré, „Szakmai vizsgák” – MNB: Biztosítási ügynöki, brókeri tevékenység (2023), Egyéb pénzügyi kiegészítő tevékenység (2024)) → Így dolgozunk együtt (3 lépés) → „Mennyibe kerül a tanácsadás?” (0 Ft, jutalék magyarázat) → Ügyfélvélemények (4 kártya) → Aktuális (3 szezonális kártya) → GYIK (6 kérdés) → Kapcsolat (űrlap) → lábléc.

## Interaktív funkciók

### Visszahívás-kérő űrlap
Mezők: Név, Telefonszám, E-mail, „Milyen terület érdekli?” legördülő lista (nem kötelező; a dizájn chipjei helyett – Bettina döntése), Üzenet, adatkezelési hozzájárulás (kötelező checkbox). A „24 órán belül visszahívom” ígéret nem szerepelhet az oldalon.
Opciók (id → címke → mondatrész az üzenetben):
`lakas` Lakásbiztosítás · `auto` Gépjármű-biztosítás · `hitel` Bankszámla, hitel · `nyugdij` Önkéntes nyugdíjpénztár · `egeszseg` Egészségpénztár · `megtakaritas` Megtakarítás · `vallalati` Vállalati bankszámla / hitel · `vallalati-biztositas` Vállalati biztosítás · `csoportos-baleset` Csoportos balesetbiztosítás · `szerzodes-audit` Biztosítási szerződés audit · `tamogatas` Adókedvezmény, állami támogatás · `tarsashaz` Társasház-biztosítás · `egyeb` Egyéb.
Az üzenet mező előtöltése: `Jó napot kívánok! {név} vagyok. Szeretnék tájékoztatást kérni {phrase} kapcsolatban. Kérem, hívjon vissza.` (név nélkül a „{név} vagyok.” kimarad; alapból nincs kiválasztott terület, ilyenkor a „{phrase} kapcsolatban” rész is kimarad) – a terület és a név változásakor frissül, amíg a felhasználó kézzel át nem írja. A szolgáltatásoldalakról érkezve (query param, pl. `?erdeklodes=lakas`) a megfelelő terület legyen kiválasztva.

### KGFB-évforduló emlékeztető (`/gepjarmu-biztositas#emlekezteto`)
Bemenet: a jelenlegi kötelező kockázatviselési kezdete (dátum).
- Következő évforduló = a dátum hónap/nap értéke az aktuális évben; ha ma vagy korábbi, akkor a következő évben.
- Felmondási határidő = a biztosítási időszak utolsó napja (az évforduló előtti nap) − 30 nap, vagyis évforduló − 31 nap (eddig kell **beérkeznie** a felmondásnak; 2009. évi LXII. tv. 7. § (1); január 1-jei kezdetnél december 1.).
- Ha a határidő már elmúlt, a következő évi évfordulóval számol, és kiírja: „Az idei határidő már lejárt – a következő évfordulóra számoltam.”
- Emlékeztető dátuma = évforduló − 45 nap (ha az már elmúlt, akkor ma).
- Kimenet: évforduló, határidő (kiemelve), hátralévő napok, majd név + e-mail + hozzájárulás → `POST /api/kgfb` (a szerver a kezdő dátumból maga is újraszámolja a dátumokat) → megerősítő e-mail → EventBridge Scheduler küldi az emlékeztetőt. Sikeres küldés után zöld „Már csak egy lépés van hátra…” visszajelzés (a megerősítésig még nincs beállítva); a megerősítő levélben lemondó link is van.
- Dátumformátum: `toLocaleDateString('hu-HU', { year: 'numeric', month: 'long', day: 'numeric' })`. Figyelni a február 29-re.

### Adó-visszatérítés kalkulátor (`/nyugdij#kalkulator`)
- Havi befizetés csúszkával (2 000–100 000 Ft, lépték 500) + gyorsgombok: 5 000, 10 000, 20 000, „Maximum: 62 500”.
- Éves befizetés = havi × 12. Visszatérítés = min(éves × 20%, 150 000 Ft). 10 év = visszatérítés × 10 (hozam nélkül).
- Keret-sáv: visszatérítés / 150 000; alatta: hány %-ot használ ki, és havonta mennyivel többet kellene befizetni a teljes kerethez (62 500 − havi). 62 500 felett: „A havi 62 500 Ft feletti rész után már nem jár visszatérítés.”
- Apró betű: tájékoztató jellegű; legfeljebb a befizetett SZJA-ig jár; a 150 000 Ft-os keret közös az egészség- és önsegélyező pénztárral; hozamot nem tartalmaz.
- **A számok (20%, 150 000, 62 500, 30 nap, 45 nap) egyetlen config fájlban legyenek** `lastChecked` dátummal; évente (dec–jan) ellenőrizni az SZJA-törvény változásai miatt.

## Jogi és tartalmi szabályok

- Balázs OVB-n keresztül dolgozó közvetítő (valószínűleg többes ügynök). **Ne írjuk, hogy „alkusz”**, amíg ezt nem erősíti meg. Kötelező: impresszum MNB-nyilvántartási számmal, panaszkezelési tájékoztató link, adatkezelési tájékoztató (GDPR), hozzájárulás minden űrlapnál.
- **Ügyfélvéleményeket nem szabad kitalálni.** A dizájnban lévő 4 vélemény „MINTA” címkés helyőrző; élesben csak valódi, engedéllyel közölt vélemény mehet ki (vagy a szekció kimarad).
- Ne ígérjünk garantáltan olcsóbb árat („Gyakran olcsóbb is” a megengedett megfogalmazás, Balázs megerősítése után).
- **Az OVB nevét, logóját és OVB-s linket (pl. me.ovb.hu névjegy) nem tüntetjük fel** sehol az oldalon. Tapasztalati évet („[X] év”) sem írunk ki.

## Még hiányzó adatok (helyőrzők a dizájnban)

impresszum adatai (MNB-szám, adószám, OVB-jogviszony, panaszkezelési link, tárhelyszolgáltató) · valódi vélemények · LinkedIn URL · Hitel oldal GYIK-válasz `[Balázs adja meg.]` · Rólam oldal `[Balázs saját értéke]` · az első beszélgetés pontos hossza/módja. Részletek és státusz: a fenti Google Docs teendőlistában.

## Elérhetőség (a tartalomhoz)

Telefon: +36 30 331 1106 · E-mail: info@babarczibalazs.hu · WhatsApp: https://wa.me/36303311106 · Digitális névjegykártya: https://me.ovb.hu/babarczi.balazs/ · Helyszín: Szeged.

## Munkamódszer

1. Angular projekt létrehozása (`ng new`, SCSS, SSR), tokenek és alap layout (fejléc, lábléc, mobil sáv).
2. Főoldal, majd a szolgáltatásoldal sablon adatvezérelten, utána Rólam és Kapcsolat.
3. Űrlap, kalkulátor, emlékeztető – unit tesztekkel.
4. SEO, jogi oldalak, képoptimalizálás, Lighthouse (cél: 90+ minden kategóriában), mobil teszt.
5. Deploy.

Mindig a `design/pages/` HTML-jéhez igazodj pixelre és szövegre; ha eltérnél tőle, előbb kérdezz.
