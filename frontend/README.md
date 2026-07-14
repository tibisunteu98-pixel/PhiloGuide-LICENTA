This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Autentificare si baza locala M5

Aplicatia foloseste SQLite local, migrari Drizzle, parole bcrypt si sesiuni opace
persistate server-side. Copiaza `.env.local.example` ca `.env.local`, completeaza
cele doua parole demo (8–72 bytes UTF-8), apoi ruleaza:

```powershell
pnpm dev:db:migrate
pnpm dev:db:seed
pnpm dev:auth-test
pnpm dev:m6-test
pnpm dev:m7-test
```

Conturile implicite sunt `user@philoguide.local` si
`admin@philoguide.local`; rolurile sunt stabilite numai de seed/DB, nu de login.
Fisierul `data/philoguide.sqlite` si jurnalele sale sunt ignorate de Git.

SQLite este alegerea pentru demo local pe un singur calculator/proces. Nu este
stocare persistenta pentru Vercel/serverless si nu partajeaza date intre instante;
un deploy public sau B2B trebuie sa mute adaptorul si migrarile la PostgreSQL
managed, cu backup, pooling si disponibilitate adecvata.

## Istoric si Cartile mele M6

Dupa actualizarea codului ruleaza din nou `pnpm dev:db:migrate` pentru migrarea
M6. Un rezultat final al analizei este salvat automat numai pentru utilizatorul
autentificat. Istoricul pastreaza cartile unice si prima intrebare; starile
`Vreau sa citesc`/`Am citit` sunt separate, iar eliminarea din `Cartile mele` nu
sterge istoricul. Datele cartii sunt rezolvate din catalog, nu copiate in DB.

## Rapoarte reale M7

Ruleaza `pnpm dev:db:migrate` pentru tabela `analytics_events`, coloana de
directie si backfill-ul determinist al run-urilor legacy. `/admin/reports` este
server-side si accepta intervalele 7/30/90 zile sau total. KPI-urile provin din
DB; page views sunt marcate ca telemetrie client allowlisted.

CTA-ul cartii deschide ruta validata `/out/books/[sourceId]`, apoi sursa
editoriala din catalog. Nu este link afiliat contractual. Cumpararile atribuite,
conversia si venitul raman indisponibile pana exista integrare si callback
verificabil de la un partener. Datele vechi `philo_analytics_v1` din localStorage
nu sunt citite sau importate.

## Securitate si validare M8

Ruleaza migrarea M8 inaintea aplicatiei: aceasta adauga buckets SQLite pentru
rate limiting si validari DB pentru enumurile analytics si pozitia cartilor.
Identitatile limiterului sunt HMAC; IP-ul brut nu este persistat. In rularea
directa locala se foloseste o cota de retea comuna. `PHILOGUIDE_TRUST_PROXY=true`
se activeaza numai dupa ce un proxy controlat rescrie headerele forwarded. Un
deploy multi-instanta trebuie sa foloseasca PostgreSQL si limiter distribuit.

Limitele pentru analiza sunt 24/minut si 80/ora guest, respectiv 48/minut si
320/ora user. Pentru cloud sunt 6/10 minute si 15/zi guest, respectiv 24/10
minute si 60/zi user. Un flux maxim consuma patru requesturi locale (initial si
pana la trei continuari), dar exact un singur apel AI final: guest poate explora
sase intrebari complete rapid, iar user are un burst de patru ori mai mare si
pana la 60 finale/zi. Nu crestem cotele zilnice deoarece TPM/TPD ale providerului
raman constrangerea reala, iar limitele exacte ale contului pot varia. Daca acea
cota cloud este epuizata sau providerul refuza cererea, finalizarea, validarea si
persistenta continua universal cu raspunsul local; numai cota generala produce
429.

`PHILOGUIDE_RATE_LIMIT_SECRET` trebuie sa fie un secret aleator de minimum 32
bytes in productie. `NEXT_PUBLIC_SHOW_SMS_DEBUG=true` afiseaza diagnosticul SMS
numai pentru prezentarea tehnica; implicit acesta este ascuns.

Retentia demo este: analytics brute 90 zile, buckets 48 ore si sesiuni revocate
30 zile; intrebarile raman pana la stergerea contului si nu sunt eliminate de
cleanup. Auditul este dry-run implicit:

```powershell
pnpm dev:retention-cleanup
pnpm dev:retention-cleanup -- --apply
pnpm dev:security-test
```

Checklist release local: `dev:db:migrate`, toate testele `dev:*test`, `lint`,
`build` si `audit`. Nu se accepta advisories high/critical.

Auditul M8 pastreaza fara upgrade automat trei advisories moderate tranzitive:
`GHSA-67mh-4wv8-2f99` (esbuild din drizzle-kit, tooling),
`GHSA-h67p-54hq-rp68` (js-yaml din ESLint, tooling) si
`GHSA-qx2v-qp2m-jg93` (PostCSS inclus de Next). Se reevalueaza la urmatorul
upgrade controlat Next/Drizzle/ESLint; nu exista high sau critical la checkpoint.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
