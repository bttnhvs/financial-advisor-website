# Infrastruktúra (AWS CDK) – telepítési útmutató

Minden az AWS-en fut; ami személyes adatot kezel, az az **eu-central-1 (Frankfurt)** régióban.
Kivétel: a CloudFront-tanúsítvány (ACM) és a Route 53 zóna/Budgets, amelyek **us-east-1**-ben vannak – ezek nem tárolnak látogatói adatot.

| Stack | Régió | Tartalom |
|---|---|---|
| `BabarcziGlobal` | us-east-1 | Route 53 zóna, Budgets riasztás, GitHub deploy-szerepkör (OIDC) |
| `BabarcziCert` | us-east-1 | TLS-tanúsítvány (`babarczibalazs.hu`, `www.`) |
| `BabarcziSite` | eu-central-1 | S3 + CloudFront, API Gateway + 8 Lambda, DynamoDB, EventBridge Scheduler, SES (küldés + fogadás) |

A Lambdák kódja: `server/` (tesztek: `npm run test:server`).

**Várható költség:** kb. 1 USD/hó (Route 53 zóna 0,50 USD; a többi forgalom ekkora oldalnál az ingyenes kereten belül vagy fillérek; SES: 0,10 USD / 1000 levél). A Budgets 10 USD/hó felett riaszt.

## Bemutató változat (domain és backend nélkül)

Az oldal megmutatható a CloudFront saját címén (`https://dxxxx.cloudfront.net`), saját domain, tanúsítvány, e-mail és
backend nélkül. Az űrlapok ebben a buildben csak **szimulálják** a küldést (nem megy levél, nem tárolódik adat), és
a keresők nem indexelik az oldalt (`X-Robots-Tag: noindex`). A forgalom a CloudFront és az S3 ingyenes keretébe fér.

A gyökérmappából:

```powershell
npm run build:demo
```

Az `infra` mappából (első alkalommal előtte egyszer: `npx cdk bootstrap`). A bemutató abba a régióba települ, amelyikbe az `aws login` bejelentkezett:

```powershell
$env:PREVIEW = "1"; npx cdk deploy BabarcziPreview
```

A kimenet `Url` sora a bemutató címe. Módosítás után ugyanez a két parancs. Törlés (minden törlődik):

```powershell
$env:PREVIEW = "1"; npx cdk destroy BabarcziPreview
```

Ha ugyanabban a terminálban utána az éles stackekkel dolgozol: `Remove-Item Env:PREVIEW`.

## Beállítások (környezeti változók)

A beállítások nélkül a CDK hibát jelez. Ha csak kipróbálnád a `synth`-et, `$env:PLACEHOLDERS = "1"` mellett
helyőrzőkkel fut (ezzel ne telepíts).

| Név | Mi ez | Hol |
|---|---|---|
| `ALERT_EMAIL` | költségriasztás címzettje | GitHub secret |
| `FORWARD_TO` | Balázs Gmail-címe – ide megy az `info@` posta | GitHub secret |
| `ORIGIN_SECRET` | hosszú véletlen szöveg (CloudFront → API titkos fejléc, IP-hash kulcs) | GitHub secret |
| `AWS_DEPLOY_ROLE_ARN` | a `BabarcziGlobal` kimenete | GitHub variable |
| `GITHUB_OIDC_PROVIDER_ARN` | csak ha a fiókban már van GitHub OIDC provider | GitHub variable (opcionális) |

`ORIGIN_SECRET` előállítása:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

## Első telepítés (egyszer, helyben)

Kell: AWS-fiók, AWS CLI bejelentkezéssel (`aws configure sso` vagy admin hozzáférés), Node 24.

1. **CDK bootstrap** mindkét régióban (az `infra/` mappából):
   ```powershell
   npx cdk bootstrap aws://FIÓKSZÁM/eu-central-1 aws://FIÓKSZÁM/us-east-1
   ```
2. **Beállítások** a terminálban (PowerShell):
   ```powershell
   $env:ALERT_EMAIL = "..."; $env:FORWARD_TO = "...@gmail.com"; $env:ORIGIN_SECRET = "..."; $env:GITHUB_REPO = "tulajdonos/repo"
   ```
3. **Zóna:** `npx cdk deploy BabarcziGlobal` → a kimenetben a `NameServers` négy névszervere.
   Ezeket kell beállítani a **.hu domainregisztrátornál** (a domain DNS-szerverei). Az átállás néhány óra is lehet.
4. **Oldal:** a gyökérben `npm run build`, majd az `infra/` mappában:
   ```powershell
   npx cdk deploy BabarcziCert BabarcziSite
   ```
   A tanúsítvány addig vár, amíg a névszerverek át nem álltak.
5. **SES éles mód:** az új fiók SES-e „sandbox”-ban van – ott csak ellenőrzött címekre lehet levelet küldeni.
   AWS konzol → SES (Frankfurt) → *Get set up* → **Request production access** (leírás: tranzakciós levelek + double opt-in hírlevél, kis volumen). Amíg ez nincs meg, a tesztcímeket (pl. Balázs Gmailjét) az SES-ben *Verified identities* alatt kell felvenni.
6. **Ellenőrzés:** SES → Verified identities → `babarczibalazs.hu`: DKIM „Successful”, MAIL FROM „Success”.
   Küldjön egy levelet az `info@babarczibalazs.hu` címre: néhány másodperc múlva megérkezik a Gmailbe.

> **Megjegyzés:** régiónként csak egy aktív SES-fogadási szabálykészlet lehet. Ha a fiókban (Frankfurtban) már van másik, a deploy átkapcsolja erre.

## GitHub Actions

`.github/workflows/deploy.yml`: minden push/PR-nál tesztek és build.

**Most (domain nélkül):** a `main` ágon utána a `deploy-preview` job `npm run build:demo` + `cdk deploy BabarcziPreview` (eu-north-1) – a bemutató oldal minden push után frissül.
Ehhez a fiókban kézzel létrehozva (AWS CLI-vel, nem CDK-val):
- GitHub OIDC provider: `arn:aws:iam::185590438294:oidc-provider/token.actions.githubusercontent.com`
- szerep: `babarczibalazs-github-preview-deploy` – csak a `bttnhvs/financial-advisor-website` repó `main` ágáról vehető fel (a GitHub új `sub` formátuma azonosítókkal: `repo:bttnhvs@37378271/financial-advisor-website@1491332826:ref:refs/heads/main` – a GlobalStack szerepének feltételét élesítéskor ehhez kell igazítani), és csak a `cdk-hnb659fds-*-eu-north-1` szerepeket veheti fel.

**Élesítéskor (domain után):** a job visszaáll `cdk deploy --all`-ra (a régi változat a git-történetben, `bdccf94`).
Mivel az OIDC provider már létezik, a `GITHUB_OIDC_PROVIDER_ARN` változóba a fenti ARN kerüljön (fiókonként csak egy lehet).
Az első helyi telepítés után állítsa be a fenti secreteket és változókat (Settings → Secrets and variables → Actions),
és hozza létre a `production` environmentet (opcionálisan jóváhagyással). A bemutató szerep ezután törölhető.

## Hírlevél küldése

A hírlevelet Balázs szövege alapján kézzel kell indítani. Előbb próbalevél egy címre, utána élesben:

```powershell
aws lambda invoke --region eu-central-1 --function-name babarczibalazs-newsletter-send --cli-binary-format raw-in-base64-out --payload file://hirlevel-proba.json valasz.json
```

`hirlevel-proba.json`:

```json
{ "subject": "Téli tippek a lakásbiztosításhoz", "text": "Tisztelt Ügyfelem!\n\n…", "testTo": "valaki@pelda.hu" }
```

Élesben a `testTo` helyett `"send": true` – nélküle a függvény csak megszámolja a címzetteket. A leiratkozó link és a levelezőprogramok „Leiratkozás” gombja automatikusan bekerül.

## Adatkezelés röviden (az adatkezelési tájékoztatóhoz)

| Adat | Hol | Meddig |
|---|---|---|
| Visszahívás-kérés | nem tárolódik, csak e-mailben megy az `info@` címre → Gmail | Balázs postafiókjában |
| Hírlevél (e-mail, hozzájárulás ideje) | DynamoDB, Frankfurt | leiratkozásig (a leiratkozás törli) |
| KGFB-emlékeztető (név, e-mail, dátumok) | DynamoDB + Scheduler, Frankfurt | az emlékeztető kiküldéséig, utána törlődik |
| Meg nem erősített feliratkozás | DynamoDB | 7 nap (TTL) |
| IP-cím | csak hash-elve, a rate limithez | 1 óra (TTL) |
| Bejövő levél az `info@` címre | S3, Frankfurt | továbbításig (legfeljebb 7 nap) |
| Lambda-naplók | CloudWatch, Frankfurt – **személyes adat nélkül** (csak hibakód) | 14 nap |

Nincs point-in-time backup a táblákon, hogy a törölt adat ne éljen tovább mentésben.
Az AWS adatfeldolgozói feltételei (GDPR DPA) az AWS Service Terms része, külön aláírni nem kell.
