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
- exact 24 de intrari, cate 3 per directie;
- exact 3 introduceri generale separate, folosite numai cand nicio directie nu este eligibila;
- exact un rol `foundational`, unul `alternative` si unul `complementary` per directie;
- descrieri parafrazate, URL-uri verificabile, fara scraping/branding neautorizat;
- test DEVTOOLS de integritate a catalogului.

### M2 — Contextualizare AI pentru trei carti `[COMPLET 2026-07-14]`

Task principal: Integrare AI cloud. Dependenta: M1.

- acelasi request cloud final, fara apel per carte;
- inputul include numai cele trei carti selectate si date editoriale controlate;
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
- trei carduri sunt lizibile si accesibile.

### M4 — Homepage, inspiratie si Explore `[COMPLET 2026-07-14]`

Task principal: UI si prezentare; Research livreaza continutul. Dependente: M1–M3.

- chatul ramane punctul vizual principal;
- intrari distincte `Nu stiu ce sa intreb` si `Vreau sa explorez`;
- inspiratia alege controlat o directie/intrebare/rezumat/resursa si permite alta selectie;
- Explore afiseaza 8 directii si exact 3 carti per directie;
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
