# DEVTOOLS

## Test final de release

`pnpm dev:release-test` ruleaza secvential testul complet de parcurs, toate suitele
functionale existente, verificarile de securitate, lint si build. Nu porneste
serverul, nu consuma API cloud si foloseste baze de date temporare pentru testele
care au nevoie de persistenta.

`pnpm dev:journey-test` ruleaza numai scenariile semantice finale: cel putin o
intrebare pentru fiecare dintre cele noua directii, fallback-ul general si
ramurile Da, Nu -> Da si toate Nu ale clarificarii.

`release-manual-checklist.md` contine aceleasi intrebari si rezultatele asteptate
pentru verificarea vizuala in browser, plus fluxurile guest/user/admin.

Acest folder contine exclusiv unelte interne pentru testare, diagnostic si workflow.
Ele se pastreaza in proiect pentru dezvoltari viitoare, dar nu fac parte din
experienta publica PhiloGuide.

Conventii:

- toate comenzile asociate folosesc prefixul `dev:`;
- aplicatia din `src/` nu importa fisiere din acest folder;
- orice interfata interna viitoare trebuie dezactivata in build-ul public;
- inainte de livrare verificam separarea, nu stergem automat uneltele.

## Verificare integrare cloud M2

```powershell
pnpm dev:cloud-translation-test
```

Simuleaza local un singur fetch Groq si verifica succesul, timeout/abort,
erori HTTP/JSON, ID-uri de carte lipsa, duplicate, straine sau reordonate,
fallback fara cheie si cazul fara surse. Nu consuma API-ul real.

## Verificare catalog editorial

```powershell
pnpm dev:catalog-test
```

Verifica ID-urile unice, triadele celor 8 directii clasice, recomandarea unica
`general_ethics`, cele doua carti ale fallback-ului general, rolurile editoriale,
campurile obligatorii si fallback-ul copertelor fara drepturi validate.

## Verificare continut Homepage si Explore

```powershell
pnpm dev:editorial-directions-test
```

Verifica exact 9 noduri editoriale, 18 startere distincte, rezumatele de
60–100 de cuvinte, marcarea GE ca arie editoriala si maparea asertiva la
8×3 carti plus recomandarea unica GE. Nu apeleaza AI si nu porneste o ruta publica.

## Runner SMS

```powershell
pnpm dev:sms-test
```

Ruleaza intrebarile din `sms-test-cases.ts` prin analyzer-ul real si afiseaza
rezultatele. Nu antreneaza si nu modifica sistemul SMS.

## Server local cu limite prudente

Pentru un PC cu 8 GB RAM:

```powershell
pnpm dev:safe
```

Comanda refuza pornirea daca portul 3000 este deja ocupat, limiteaza heap-ul
Node la 1024 MB si foloseste Webpack. Pentru oprire dintr-un al doilea terminal:

```powershell
pnpm dev:stop
```

Nu porni simultan `pnpm dev` si `pnpm dev:safe`.

## M5 — baza locala, seed si autentificare

```powershell
pnpm dev:db:generate
pnpm dev:db:migrate
pnpm dev:db:seed
pnpm dev:auth-test
pnpm dev:m6-test
pnpm dev:m7-test
```

Migrarea foloseste `PHILOGUIDE_DATABASE_PATH` sau implicit
`data/philoguide.sqlite`. Seed-ul este idempotent si refuza sa ruleze daca
parolele `PHILOGUIDE_DEMO_USER_PASSWORD` si
`PHILOGUIDE_DEMO_ADMIN_PASSWORD` lipsesc ori nu au 8–72 bytes UTF-8. Testul auth
creeaza si sterge numai propria baza temporara din directorul sistemului.

Testul M6 verifica distinct iesirile finale ale clarificarii, retry idempotent,
tranzactie, carti unice, prima intrebare stabila, cele doua stari, eliminare fara
stergerea istoricului, izolarea utilizatorilor si cascadele FK.

Testul M7 verifica DB goala, analiza finala guest/user, idempotency, filtrele
UTC, redirectul rezolvat numai din catalog, page-view allowlist, mutatia de
status atomica impreuna cu eventul, anonimizarea la stergerea userului, surse
legacy/disparute, backfill determinist si absenta datelor sensibile din schema.

## M8 — securitate si retentie

```powershell
pnpm dev:security-test
pnpm dev:retention-cleanup
```

Testul M8 foloseste exclusiv o baza temporara si verifica body/origin guards,
rate limiting atomic, identitati HMAC fara IP brut, trust proxy explicit,
constrangerile DB, ruta outbound, flag-ul de diagnostic SMS si limita raspunsului
cloud. Cleanup-ul este dry-run implicit; `-- --apply` sterge numai telemetria
mai veche de 90 zile, buckets mai vechi de 48 ore si sesiunile expirate/revocate.
Nu sterge intrebarile sau istoricul utilizatorului.

Testul acopera si boundary-urile 24/48 pe minut si 80/320 pe ora pentru analiza,
6/24 la 10 minute si 15/60 pe zi pentru cloud, fallback-ul local final la cota,
validarea a 0-3 surse si idempotenta persistentei. Limita generala ramane hard
429 si este verificata separat.
