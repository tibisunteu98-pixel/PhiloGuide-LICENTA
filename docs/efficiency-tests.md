# PhiloGuide — registrul Testelor de eficienta

Actualizat: 2026-07-13

## Metodologie v1

Testul se face din perspectiva checkpoint-ului viitor in care functia ar fi implementata. Presupunem realizate functiile aprobate care o preced, apoi calculam costul marginal si complexitatea cumulata.

Inainte de punctaj stabilim necesitatea:

- `NECESARA PENTRU RELEASE`: testul optimizeaza solutia, resursele si limitele; un scor mic nu elimina functia;
- `OPTIONALA`: testul poate aproba, simplifica, amana sau respinge functia.

Fiecare functie primeste 0–2 puncte pentru:

1. reutilizarea codului si datelor existente;
2. valoarea vizibila pentru utilizator/demo;
3. costul marginal de implementare (scor mare = cost mic);
4. riscul si dependentele (scor mare = risc mic);
5. usurinta de explicare, testare si mentenanta.

Verdicturi:

- 8–10: merita;
- 5–7: simplificam sau amanam;
- 0–4: nu implementam.

Un scor bun nu trece automat daca functia cere rescrierea nucleului SMS/AI sau o dependenta majora neaprobata.

## ET-001 — Profil + istoric unic + Cartile mele

- Checkpoint: dupa login real si baza de date.
- Reutilizare: 2/2 — profilul, cartile din `sources` si recomandarile publice exista.
- Valoare vizibila: 2/2 — profilul capata o functie reala si continuitate.
- Cost marginal: 1/2 — necesita persistenta, API si UI, dar foloseste infrastructura aprobata pentru login.
- Risc/dependente: 1/2 — depinde de autentificare si schema bazei de date.
- Explicare/testare: 2/2 — istoricul unic si cele doua stari sunt usor de demonstrat.
- Total: 8/10.
- Verdict: merita in milestone-ul login + baza de date.

## ET-002 — Intrebarea asociata recomandarii

- Checkpoint: implementarea istoricului.
- Reutilizare: 2/2 — inputul exista in `AnalysisResponse.original`, iar cartea in `sources`.
- Valoare vizibila: 1/2 — context util, dar nu functie centrala.
- Cost marginal: 2/2 — un camp optional si o linie in profil daca este inclusa cu istoricul.
- Risc/dependente: 1/2 — aceeasi carte poate proveni din intrebari diferite.
- Explicare/testare: 2/2 — usor de urmarit.
- Total: 8/10.
- Verdict: merita conditionat, numai ca subfunctie ET-001.
- Solutie minima: pastram prima intrebare; fara lista completa si fara tabela separata de evenimente.

## ET-003 — Extinderea catalogului la 24 de carti

- Clasificare: `OPTIONALA`, aprobata pentru valoarea vizibila adaugata release-ului.
- Checkpoint: dupa research-ul editorial si inaintea task-ului UI pentru recomandarile multiple.
- Reutilizare: 2/2 — catalogul pe directii, retriever-ul cu limita implicita de trei si randarea listelor exista deja.
- Valoare vizibila: 2/2 — fiecare analiza poate oferi o selectie mai bogata, iar catalogul alimenteaza si inspiratia/explorarea din homepage.
- Cost marginal: 2/2 — modificarile structurale de cod sunt mici; volumul principal este continutul editorial.
- Risc/dependente: 1/2 — cele 16 intrari noi necesita selectie, surse verificabile, parafraze si coerenta intre cele 8 directii.
- Explicare/testare: 2/2 — regula de trei carti per directie si campurile obligatorii sunt usor de demonstrat si verificat.
- Total: 9/10.
- Verdict: merita; mergem direct de la 8 la 24, fara etapa intermediara la 16.
- Limita: research-ul stabileste continutul si provenienta datelor; task-ul UI stabileste numai afisarea.

## ET-004 — Carduri de carte cu coperta si descriere editoriala unica

- Clasificare: `OPTIONALA`, aprobata ca extensie vizibila a recomandarilor multiple.
- Checkpoint: dupa stabilirea celor 24 de intrari si a contractului editorial pentru descrieri/coperte.
- Reutilizare: 2/2 — UI-ul afiseaza deja lista, descrierea bazata pe sursa, justificarea, metadatele si CTA-ul.
- Valoare vizibila: 2/2 — cardul cu coperta este imediat recognoscibil, iar descrierea contextualizata explica relevanta cartii pentru intrebare.
- Cost marginal: 2/2 — necesita camp pentru coperta si layout responsive, dar nu adauga generare sau compunere dinamica de text.
- Risc/dependente: 1/2 — drepturile/sursele copertelor si formularea fidela a motivarii trebuie verificate.
- Explicare/testare: 2/2 — o descriere unica si maparea carte-directie sunt usor de demonstrat.
- Total: 9/10.
- Verdict: merita ca submilestone al extinderii catalogului.
- Solutie eficienta: UI-ul afiseaza un singur text; foloseste descrierea AI validata, iar descrierea editoriala pregatita prin research este fallback.

## ET-005 — Legatura AI intre SMS si trei recomandari

- Clasificare: `OPTIONALA`, aprobata conditionat ca explicatie a traseului analiza → recomandare.
- Checkpoint: dupa catalogul de 24 de carti si inaintea cardurilor UI finale.
- Reutilizare: 2/2 — analiza SMS, selectia celor maximum trei carti, descrierile editoriale si unicul apel AI exista in flux.
- Valoare vizibila: 2/2 — utilizatorul intelege de ce a primit fiecare carte si cum difera cele trei abordari.
- Cost marginal: 2/2 — extindem acelasi prompt si acelasi JSON; nu adaugam requesturi separate.
- Risc/dependente: 0/2 — trebuie prevenite inventarea continutului, ID-urile lipsa/duplicate si atribuirea unor diferente nedocumentate.
- Explicare/testare: 2/2 — trei ID-uri de intrare trebuie sa produca exact trei texte validate, cu fallback determinist.
- Total: 8/10.
- Recomandare a testului: merita conditionat de JSON strict, validare semantica locala si fallback la descrierile editoriale.
- Verdict utilizator: aprobat conditionat; conditiile testului devin criterii obligatorii de implementare.
- Limita: AI-ul explica relatia; SMS selecteaza directia, retriever-ul selecteaza cartile, iar research-ul ramane autoritatea despre continutul lor.

## ET-006 — Siguranta si controlul abuzului

- Clasificare: `NECESARA PENTRU RELEASE`; testul stabileste pachetul minim si ordinea, nu decide eliminarea lui.
- Checkpoint: dupa finalizarea contractului AI, autentificarii reale si bazei de date, inainte de validarea finala a release-ului.
- Reutilizare: 1/2 — exista validare pentru request, timeout, JSON strict, cheie server-side si fallback; lipsesc controalele de trafic si autorizarea server-side.
- Valoare vizibila: 1/2 — nu este o functie spectaculoasa in UI, dar protejeaza demonstratia, costul AI, datele si credibilitatea produsului.
- Cost marginal: 1/2 — pachetul minim traverseaza API-ul, autentificarea, configuratia Next si observabilitatea, dar poate folosi infrastructura aleasa anterior.
- Risc/dependente: 2/2 — implementarea tarzie, dupa stabilizarea dependentelor, evita refacerea protectiilor si reduce riscul operational.
- Explicare/testare: 2/2 — limitele, raspunsurile 401/403/413/429, autorizarea si fallback-ul pot avea teste deterministe.
- Total: 7/10.
- Verdict: necesar; implementare minima controlata, nu suita enterprise.
- Pachet minim: auth/autorizare server-side, rate limiting si cote, request body limit, validare runtime, security headers si CSRF unde este relevant, logging minim fara date sensibile si pastrarea validarilor/fallback-ului AI.
- Amanat in afara release-ului daca nu apare un risc demonstrat: antifrauda avansata, moderare generala, WAF personalizat, detectie sofisticata de prompt injection si platforma complexa de observabilitate.

## ET-007 — Explore: arbore cu 8 directii si 24 de carti

- Clasificare: `NECESARA PENTRU RELEASE`; este forma concreta a explorarii cerute de feedbackul profesorului.
- Checkpoint: dupa catalogul de 24 de carti si componenta reutilizabila de card, in interiorul milestone-ului homepage extins.
- Reutilizare: 2/2 — foloseste cele 8 directii SMS, catalogul, retriever-ul si cardurile deja planificate.
- Valoare vizibila: 2/2 — transforma continutul semantic ascuns intr-un punct major de explorare fara intrebare initiala.
- Cost marginal: 2/2 — nu cere backend ori algoritm nou si nu apeleaza AI; adauga selectie si expandare peste datele existente.
- Risc/dependente: 1/2 — arborele trebuie sa ramana lizibil si responsive, iar cele 8 rezumate necesita validare editoriala.
- Explicare/testare: 2/2 — 8 directii × 3 carti, selectie determinista si fallback-uri usor de verificat.
- Total: 9/10.
- Verdict utilizator: aprobat.
- Forma minima: arbore pe desktop, accordion/lista expandabila pe mobil; o directie activa afiseaza rezumat, concepte si trei carduri cu descriere editoriala fixa.
- Limita: fara analiza SMS si fara apel AI in Explore; contextualizarea ramane exclusiv in fluxul pornit de la intrebare.
