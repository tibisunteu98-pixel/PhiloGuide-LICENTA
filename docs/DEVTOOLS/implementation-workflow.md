<!-- DEVTOOLS: registru intern de implementare si acceptare; nu face parte din produsul public. -->

# PhiloGuide — workflow final de implementare

Checkpoint: 2026-07-14. Hub: `019f5228-a264-7310-b36a-9ee621b82401`.

## Regula de executie

Fiecare milestone incepe numai dupa acceptarea dependentelor sale. Task-ul tematic
relevant produce research-ul/proiectarea ori implementarea specializata; hub-ul
integreaza rezultatul, inspecteaza diff-ul si ruleaza validarile cumulative.

Un milestone este complet numai daca:

1. toate criteriile sale de acceptare sunt verificabile;
2. DEVTOOLS dedicate trec;
3. `pnpm lint` si `pnpm build` trec;
4. regresiile SMS si clarificare trec cand sunt afectate;
5. fallback-urile functioneaza;
6. master to-do si dashboard-ul sunt sincronizate;
7. limitele ori deciziile ramase sunt raportate utilizatorului.

## Ordine si criterii

### M1 — Contract si catalog editorial `[COMPLET 2026-07-14]`

Task principal: Research general. Dependente: niciuna.

- contract comun: ID stabil, directie, rol editorial, tip, descriere, justificare,
  limitare, sursa si date optionale pentru coperta;
- exact 24 de intrari, cate 3 pentru fiecare dintre cele 8 directii filosofice;
- un nod editorial `general_ethics`, separat de teorii, cu o singura introducere generala in etica;
- exact 2 introduceri generale separate, Platon si Nagel, folosite numai cand nicio directie nu este eligibila;
- exact un rol `foundational`, unul `alternative` si unul `complementary` per directie;
- descrieri parafrazate, URL-uri verificabile, fara scraping/branding neautorizat;
- test DEVTOOLS de integritate a catalogului.

### M2 — Contextualizare AI pentru cartile selectate `[COMPLET 2026-07-14]`

Task principal: Integrare AI cloud. Dependenta: M1.

- acelasi request cloud final, fara apel per carte;
- inputul include numai cele 1–3 carti selectate si date editoriale controlate;
- output JSON strict, exact un rezultat pentru fiecare ID, fara duplicate/ID-uri noi;
- SMS, scorurile si selectia cartilor raman autoritatea locala;
- fallback atomic la descrierile editoriale daca raspunsul comun este invalid;
- DEVTOOLS cu succes, timeout, HTTP invalid, JSON invalid si ID-uri invalide.

### M3 — Componenta reutilizabila de carte `[COMPLET 2026-07-14]`

Task principal: UI si prezentare. Dependente: M1–M2.

- coperta/stare fallback, titlu, autor, metadate, un singur text, CTA;
- descriere AI validata in analiza, descriere fixa in Explore/fallback;
- layout orizontal desktop si vertical responsive;
- CTA si tracking-ul existent nu regreseaza;
- listele cu 1–3 carduri sunt lizibile si accesibile.

### M4 — Homepage, inspiratie si Explore `[COMPLET 2026-07-14]`

Task principal: UI si prezentare; Research livreaza continutul. Dependente: M1–M3.

- chatul ramane punctul vizual principal;
- intrari distincte `Nu stiu ce sa intreb` si `Vreau sa explorez`;
- inspiratia alege controlat o directie/intrebare/rezumat/resursa si permite alta selectie;
- Explore afiseaza 8 directii filosofice si aria editoriala `general_ethics`;
- directiile filosofice au cate 3 carti, iar `general_ethics` are o singura carte;
- arbore desktop, lista/accordion mobil, fara apel AI in Explore;
- selectia se schimba fara reload.

### M5 — Autentificare si persistenta `[COMPLET 2026-07-14]`

Task principal: hub, cu decizie explicita de provider la inceput. Dependente: M4.

- login/logout/sesiune reale si rol atribuit server-side;
- schema persistenta pentru utilizatori, profil si recomandari unice;
- secrete numai server-side si configurare locala documentata;
- migrare/fallback demonstrativ numai daca este marcat clar;
- teste pentru acces anonim, user si admin.

Decizie implementata: SQLite local pentru demo Windows, cu Drizzle, parole
hash-uite si sesiuni opace server-side. PostgreSQL managed ramane migrarea
obligatorie pentru deploy serverless sau scenariul B2B; fisierul SQLite local nu
este stocare persistenta compatibila cu Vercel.

### M6 — Profil, istoric si Cartile mele `[COMPLET 2026-07-14]`

Task principal: UI si prezentare + infrastructura M5. Dependenta: M5.

- recomandari unice per utilizator;
- prima intrebare asociata cartii, fara event log complet;
- `Vreau sa citesc` si `Citite`, cu mutare determinista intre stari;
- `Cartile mele` apare dupa prima selectie;
- istoric general separat si persistent.

Implementare: numai rezultatele finale ale utilizatorilor autentificati creeaza
run-uri. UUID-ul cererii face retry-ul idempotent, iar tranzactia salveaza run-ul,
cele 0–3 surse si istoricul unic. `Cartile mele` este separat de istoric, astfel
incat eliminarea unei stari nu sterge recomandarea primita.

### M7 — Rapoarte reale `[COMPLET 2026-07-14]`

Task principal: hub/UI dupa audit. Dependente: M5–M6.

- separare explicita intre date reale si demo;
- metricile provin din evenimente persistente definite;
- autorizare admin server-side;
- clickul afiliat, atribuirea si conversia au definitii testabile;
- nu se inventeaza achizitii ori venituri.

Implementare: agregari server-side din SQLite, evenimente pseudonime pentru
analize finale, deschideri externe, stari si page-view telemetry allowlisted.
Linkurile sunt surse editoriale, nu afiliere contractuala; cumpararile si venitul
raman explicit indisponibile pana la un callback verificabil de la un partener.

### M8 — Siguranta si validare finala

Task principal: hub; toate task-urile tematice reruleaza verificarile relevante.
Dependente: M1–M7.

- rate limiting/cote, body limit, validare runtime, headers si CSRF unde se aplica;
- logging minim fara input filosofic ori date sensibile in clar;
- raspunsuri controlate 400/401/403/413/429;
- test end-to-end pentru intrebare, clarificare, AI/fallback, carti, Explore,
  cont, istoric si admin;
- QA vizual cu `pnpm dev:safe`, urmat obligatoriu de `pnpm dev:stop`;
- lint, build si toate DEVTOOLS trec.

Checkpoint 2026-07-14: `COMPLET`. Rate limiter SQLite/HMAC, request guards,
sesiuni/login, Groq caps, headers/CSP, flag-ul SMS debug, retentia si migrarea
`0003_m8_security` sunt implementate. Toate testele cumulative, lint si build
trec; auditul are zero high/critical si trei moderate tranzitive documentate.
Serverul dev nu a fost pornit in validarea M8, conform constrangerii PC-ului.

Recalibrare dupa test live: un flux poate folosi initialul si maximum trei
continuari, dar numai finalul este eligibil pentru cloud. Cota generala ramane
hard 429; epuizarea cotei AI produce fallback local si nu mai intrerupe
finalizarea. Burst-urile sunt 24/80 guest si 48/320 user pentru analiza locala,
respectiv 6/15 guest si 24/60 user pentru AI (interval scurt/zi).

### M9 — Etica generala si fallback editorial calibrat `[COMPLET 2026-07-14]`

Task-uri: SMS, Research general, UI, AI cloud si DB. Dependente: M1–M8.

- `general_ethics` este un nod tehnic sub `ethics`, marcat `editorialProblemArea`, nu o a cincea teorie;
- canalul `moralDomain` separa intrebarile morale cotidiene de utilizarile practice ale termenilor ambigui;
- directiile etice specifice au prioritate, iar clarificarea pastreaza `general_ethics` drept fallback moral controlat;
- catalogul final are 27 de carti: 8 × 3 directionale, 1 pentru `general_ethics` si 2 pentru fallback-ul `general`;
- AI-ul valideaza cardinalitatea 1/2/3 si nu prezinta `general_ethics` ori fallback-ul general drept clasificari teoretice;
- migrarea `0004_married_chameleon` pastreaza datele existente si permite noua directie in runs si analytics;
- corpusul SMS include 36 regresii istorice si 34 cazuri etice asertive.
