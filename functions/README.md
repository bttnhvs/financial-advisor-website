# Űrlapok bekötése – beállítási teendők

A weboldal statikus. Az űrlapok így működnek:

| Űrlap | Hová megy | Kulcs helye |
|---|---|---|
| Visszahívás-kérés | Web3Forms → e-mail az info@babarczibalazs.hu címre | `src/app/core/integrations.ts` (nyilvános access key) |
| Hírlevél, KGFB-emlékeztető | `POST /api/subscribe` (ez a Pages Function) → Brevo double opt-in | Cloudflare Pages környezeti változók (titkos) |
| Spamvédelem | Cloudflare Turnstile + rejtett csapdamező minden űrlapon | site key: `integrations.ts`, secret: környezeti változó |

Fejlesztéskor (`ng serve`) a küldés csak **szimulált**: semmi nem megy el, a konzolban látszik egy `[LeadService]` sor. A Turnstile a Cloudflare teszt-kulcsával fut, amely mindig átenged.

## 1. Web3Forms (visszahívás)

1. Regisztráció a https://web3forms.com oldalon az `info@babarczibalazs.hu` címmel, majd az access key bemásolása ide: `INTEGRATIONS.web3forms.accessKey`.
2. Turnstile-ellenőrzés: Web3Forms **Pro** funkció. Itt kell beállítani: Web3Forms dashboard → a form beállításai → Captcha: Cloudflare Turnstile → secret key.
   Pro nélkül a Web3Forms nem ellenőrzi a tokent. Ilyenkor csak a csapdamező és a Web3Forms saját szűrője véd.

## 2. Cloudflare Turnstile

1. Cloudflare → Turnstile → widget hozzáadása. Domain: `babarczibalazs.hu`, mód: *Managed*.
2. A site key ide kerül: `INTEGRATIONS.turnstile.siteKey`.
3. A secret key a Pages környezeti változója lesz (`TURNSTILE_SECRET_KEY`), lásd lent.

## 3. Brevo (hírlevél, KGFB-emlékeztető)

1. **Két lista:**
   - „Hírlevél”
   - „KGFB-emlékeztető”

   Mindkettő azonosítója egy szám, ez kell a környezeti változókhoz.
2. **Kontakt-attribútumok** (Contacts → Settings → Contact attributes):
   - `NEV` (Text)
   - `KGFB_KEZDET` (Date)
   - `KGFB_EVFORDULO` (Date)
   - `KGFB_HATARIDO` (Date)
   - `KGFB_EMLEKEZTETO` (Date)
3. **Double opt-in sablon:** a „Double opt-in” típusú megerősítő levél sablonja. Az azonosítója a `BREVO_DOI_TEMPLATE_ID` értéke.
4. **Automatizmus:** a „KGFB-emlékeztető” listán a `KGFB_EMLEKEZTETO` dátumon küldjön levelet Balázs nevében.
   Az évforduló évente ismétlődik, ezért kell vagy egy évenkénti szabály az automatizmusban, vagy az, hogy Balázs a váltás után frissítse az adatokat.
5. **API-kulcs:** SMTP & API → API keys. **Csak** a Pages környezeti változóba kerülhet, a kódba soha.

## 4. Cloudflare Pages környezeti változók

Settings → Environment variables (Production), mindegyik *Encrypted*:

| Változó | Példa |
|---|---|
| `BREVO_API_KEY` | `xkeysib-…` |
| `TURNSTILE_SECRET_KEY` | `0x4AAAA…` |
| `BREVO_LIST_NEWSLETTER` | `3` |
| `BREVO_LIST_KGFB` | `7` |
| `BREVO_DOI_TEMPLATE_ID` | `12` |
| `BREVO_DOI_REDIRECT_URL` | `https://babarczibalazs.hu/?feliratkozas=megerositve` |

Ha valamelyik hiányzik, a függvény 500-as hibát ad, és a Pages logban látszik, melyik változó az.

## Tesztek

- `npm test`: az Angular-oldali küldés, az űrlapok és a Turnstile-kezelés tesztjei.
- `npm run test:server`: a Pages Function tesztjei (Turnstile-ellenőrzés, adatellenőrzés, Brevo-hívás).
- Helyi kipróbálás valódi függvénnyel (opcionális): `npx wrangler pages dev dist/babarczi-balazs/browser`, a változókkal egy `.dev.vars` fájlban. **Ezt a fájlt nem szabad commitolni.**
