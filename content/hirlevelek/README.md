# Hírlevelek

Negyedévente egy levél (a lábléc ezt ígéri: „Negyedévente egy rövid levél: kötelezőváltás, év végi pénztári befizetés, fontos változások”).

| Fájl | Javasolt küldés | Téma |
|---|---|---|
| `2027-1-januar` | január közepe–vége | szja-bevallás: rendelkezés a pénztári visszatérítésről, KGFB-évforduló, éves átnézés |
| `2027-2-aprilis` | április | viharszezon előtt: lakás- és társasház-biztosítás (alulbiztosítás, felújítás, viharkár) |
| `2027-3-julius` | július | félidő: pénztári keret kihasználása, élet- és balesetbiztosítás |
| `2027-4-november` | november közepe | év végi pénztári befizetés (dec. 31.), éves átnézés, vállalkozások |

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
- Balázs jóváhagyása a tartalomra (CLAUDE.md jogi szabályai: nincs „alkusz”, „független”, OVB, garantáltan olcsóbb ár, kitalált vélemény).
