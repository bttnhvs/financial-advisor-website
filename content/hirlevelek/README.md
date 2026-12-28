# Hírlevelek

Negyedévente egy levél (a lábléc ezt ígéri: „Negyedévente egy rövid levél: kötelezőváltás, év végi pénztári befizetés, fontos változások”).

| Fájl | Javasolt küldés | Téma |
|---|---|---|
| `2027-1-januar` | január második fele | adó-visszatérítés: rendelkezés az szja-bevallásban; éves bankszámladíj-kimutatás |
| `2027-2-aprilis` | **március eleje** (a felmondás határideje március 31.) | lakás- és társasház-biztosítás váltása az évfordulótól függetlenül |
| `2027-3-julius` | június eleje | félidő: pénztári keret; utasbiztosítás; egészségpénztár és beiskolázás |
| `2027-4-november` | november közepe | adókedvezmény teljes kihasználása (pénztár, nyugdíjbiztosítás), KGFB-évforduló, élet- és balesetbiztosítás |

- `*.md` – olvasható változat, ezt kell Balázzsal jóváhagyatni. Az első sor a tárgy.
- `*.proba.json` – próbalevél egy címre. A `testTo` értékét át kell írni (szándékosan érvénytelen, így véletlenül nem megy ki).
- `*.eles.json` – éles kiküldés minden megerősített feliratkozónak (`"send": true`).

Az aláírás (név, telefon, e-mail) és a leiratkozó link **automatikusan** a levél végére kerül (`server/lib/emails.ts` → `newsletterMail`), ezért a szövegben nincs.

Küldés: `infra/README.md` → „Hírlevél küldése”, pl.:

```powershell
aws lambda invoke --region eu-central-1 --function-name babarczibalazs-newsletter-send --cli-binary-format raw-in-base64-out --payload file://content/hirlevelek/2027-1-januar.proba.json valasz.json
```

Ha az `.md`-t módosítod, a JSON-okat újra kell generálni (vagy kézzel átírni) – a két fájlnak egyeznie kell.

## Küldés előtt ellenőrizni

- A számok (20%, 150 000 Ft, 750 000 Ft / havi 62 500 Ft, 30 nap, 45 nap) a `src/app/core/rules.ts` szerint – évente (dec–jan) ellenőrizni az szja-törvénnyel.
- A januári levélnél: a pénztári adó-visszatérítés igénylésének aktuális menete (rendelkező nyilatkozat az szja-bevallásban / NAV eSZJA).
- A márciusi levélnél: 2027-ben is él-e a márciusi váltás, változatlan-e a határidő (március 31-i beérkezés, április 30-i megszűnés), és a társasházakra is érvényes-e (MNB-tájékoztató).
- A júniusi levélnél: az utasbiztosítás kárrendezésének leírása és az egészségpénztári beiskolázás feltételei (Balázs és a pénztár szabályzata szerint).
- A novemberi levélnél: a nyugdíjbiztosítás 130 000 Ft-os és az együttes 280 000 Ft-os határa.
- Balázs jóváhagyása a tartalomra (CLAUDE.md jogi szabályai: nincs „alkusz”, „független”, OVB, garantáltan olcsóbb ár, kitalált vélemény).
