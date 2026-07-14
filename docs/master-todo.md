# PhiloGuide — master to-do

Actualizat: 2026-07-14

## Reguli

- Regula principala — eficienta extinderii: refolosim prioritar codul, datele, fluxurile si componentele deja construite; functiile noi trebuie sa adauge valoare vizibila cu modificari cat mai mici si usor de explicat utilizatorului.
- Evitam refactorizarile structurale si sistemele complexe daca o extensie simpla peste mecanismul existent obtine rezultatul necesar.
- Orice propunere se evalueaza si prin costul de implementare, volumul nou de cod si cat de usor poate utilizatorul sa inteleaga ce s-a schimbat.
- Feedbackul profesorului, ideile utilizatorului si deducerile Codex se marcheaza separat.
- Aplicatia se stabileste inaintea restructurarii finale a documentului Word.
- Ideile neaprobate raman in backlog si nu devin automat implementare.

### Testul de eficienta

- Regula obligatorie: nicio functie noua nesigura nu trece in implementare fara Test de eficienta.
- Inainte de scor, fiecare functie este clasificata drept `NECESARA PENTRU RELEASE` sau `OPTIONALA`.
- Pentru functiile necesare, testul nu decide eliminarea lor; decide forma minima eficienta, reutilizarea, ordinea, limitele si resursele alocate.
- Pentru functiile optionale, testul poate decide implementare, simplificare, amanare sau respingere.
- In acest master to-do pastram numai scorul, verdictul si checkpoint-ul.
- Metodologia si calculele detaliate se pastreaza separat in `docs/efficiency-tests.md`.

Regula de ordonare: lista de implementare se sorteaza dupa dependente, nu dupa ordinea in care apar ideile si nici numai dupa scor. O functie dependenta se pune imediat dupa infrastructura de care are nevoie. Ordinea se recalculeaza cand aprobam functii noi.

### Regula dinamica pentru release

La fiecare functionalitate noua propusa:

1. rescanez codul relevant si functiile deja aprobate pentru release;
2. identific ce reutilizeaza, prerequisitele, dependentele si functiile pe care le poate afecta;
3. stabilesc checkpoint-ul viitor corect si rulez Testul de eficienta in acel context;
4. decid daca este functie independenta, subfunctie a unui milestone existent sau necesita un milestone nou;
5. o inserez in ordinea logica, nu automat la final;
6. recalculez ordinea elementelor dependente si semnalez orice conflict, risc sau presupunere;
7. pastrez in master to-do numai rezumatul, iar calculul complet in registrul Testelor de eficienta;
8. nu trec la implementare pana cand utilizatorul aproba functia, limitele si pozitia ei in release.

Acces vizual permanent: dupa orice modificare a ordinii sau verdictelor, actualizez si `docs/DEVTOOLS/application-todo.html`, pagina locala care poate fi deschisa direct fara server.

## Aplicatie

### Ordine curenta de implementare (provizorie)

1. `[COMPLET 2026-07-14]` Catalog cu 24 de carti pentru cele 8 directii filosofice, o introducere `general_ethics` si 2 introduceri generale; contract stabil si validare DEVTOOLS.
2. `[COMPLET 2026-07-14]` Legatura AI dintre analiza SMS si cele 1–3 carti selectate; acelasi apel cloud produce descrieri contextualizate distincte, cu validare stricta si fallback editorial atomic. Depinde de pasul 1.
3. `[COMPLET 2026-07-14]` Carduri UI reutilizabile pentru recomandari: coperta/fallback local in stanga si descrierea contextualizata in dreapta. Depinde de contractele editoriale si AI ale pasilor 1–2.
4. `[COMPLET 2026-07-14]` Homepage extins: chat principal, inspiratie locala si explorare, construite peste continutul si componentele reutilizabile din pasii 1–3.
4.1. `[COMPLET 2026-07-14]` `Explore`: arbore interactiv desktop si lista/accordion mobil cu 8 directii filosofice plus aria editoriala `general_ethics`; 3 carti per directie si una pentru aria generala de etica.
5. Login real + baza de date pentru profiluri: `NECESARE PENTRU RELEASE`; infrastructura si tehnologia exacta se proiecteaza ulterior.
6. `[COMPLET 2026-07-14]` Profil + istoric unic + `Cartile mele`; salvare finala tranzactionala si idempotenta, stari mutabile si eliminare fara stergerea istoricului.
6.1. `[COMPLET 2026-07-14]` Prima intrebare asociata cartii unice ramane stabila; nu exista jurnal complex.
7. `[COMPLET 2026-07-14]` Rapoarte DB reale: utilizatori, analize finale, recomandari, directii, stari, deschideri externe si page-view telemetry separata; cumpararile si venitul sunt indisponibile fara callback partener.
8. Siguranta si controlul abuzului: `NECESARE PENTRU RELEASE`; hardening final dupa AI, autentificare si baza de date. Pachetul minim este stabilit prin ET-006.
9. `[COMPLET 2026-07-14]` Limbaj etic colocvial + `general_ethics`: canal moral separat, clarificare controlata, catalog/UI/AI/DB sincronizate si migrare `0004_married_chameleon`.

### A. Functionalitati noi si valoare vizibila

- Rol: acesta este registrul principal in care adaugam si aprobam ideile pentru aplicatie.
- Necesitate: extinderea homepage-ului este obligatorie pentru release si poate primi mai multe resurse decat o functie optionala.
- Directie homepage aprobata conceptual: chatul actual ramane punctul vizual principal pentru utilizatorul care are deja o intrebare.
- Sub/langa chat apar doua intrari secundare: `Nu stiu ce sa intreb` si `Vreau sa explorez`; pozitionarea exacta ramane de proiectat in UI.
- `Nu stiu ce sa intreb`: PhiloGuide alege aleatoriu dintr-un catalog editorial controlat o directie, o intrebare de pornire, un rezumat, surse academice si cartea asociata; utilizatorul poate cere alta selectie.
- `Vreau sa explorez`: acces direct la cele 8 directii filosofice, aria editoriala `general_ethics`, concepte si legaturi.
- Forma `Explore` aprobata:
  - punctul de pornire este un arbore cu cele 8 directii filosofice publice si aria editoriala `general_ethics`, nu cele 4 categorii tehnice SMS;
  - selectarea unui nod extinde ramura si afiseaza rezumatul, conceptele si catalogul sau de 1 sau 3 carti;
  - cele 3 carti pastreaza rolurile editoriale: reper fundamental, abordare diferita si abordare complementara;
  - se reutilizeaza aceeasi componenta de card, aceleasi coperte, metadate, descrieri si linkuri ca in fluxul de analiza;
  - pentru ca Explore nu porneste de la o intrebare, foloseste descrierile editoriale fixe si nu declanseaza contextualizarea AI;
  - pe desktop poate fi arbore vizual; pe ecrane mici devine lista/accordion expandabil, pastrand aceeasi ierarhie;
  - directia selectata trebuie sa poata fi schimbata fara reincarcarea paginii.
- Eficienta Explore: `9/10 — APROBAT`; calculul complet este ET-007.
- Dependente: catalogul de 24 de carti si componenta reutilizabila de card. Research-ul livreaza rezumatele/conceptele si continutul cartilor; task-ul UI livreaza arborele responsive.
- Prima idee sugerata explicit de profesor ramane explorarea prin harta, nor sau arbore de concepte interactive.
- Inlocuim ideea de `trenduri` cu `Selectia PhiloGuide`: selectie aleatorie din surse pregatite, fara pretentia unor date reale despre popularitate.
- Extindere aprobata conceptual — catalogul recomandarilor creste de la 8 la 24 de carti, cate 3 pentru fiecare dintre cele 8 directii SMS.
- Rolurile editoriale urmarite pentru fiecare directie:
  1. lucrarea fundamentala sau reperul principal (`holy grail`) al directiei;
  2. o lucrare importanta care abordeaza tema diferit;
  3. inca o lucrare complementara, preferabil prin alt autor, alta metoda sau alt nivel de accesibilitate.
- Selectia nu se face dupa intuitie si nu presupune ca cele trei carti sunt automat trei `perspective` filosofice. Diferentele trebuie justificate explicit prin research.
- Task-ul tematic `PhiloGuide — Research general` este dependenta editoriala principala. El trebuie sa identifice si sa compare surse academice/editoriale credibile pentru importanta fiecarei carti, rolul ei in directie si diferenta fata de celelalte doua.
- Research-ul trebuie sa verifice si utilitatea tehnica a surselor: pentru fiecare carte avem nevoie de titlu, autor, an original, tip, descriere care poate fi parafrazata, URL verificabil, justificarea recomandarii si limitari. Sursele trebuie sa permita folosirea metadatelor in mod licentiat/deschis ori prin parafraza si nu trebuie sa impuna scraping neautorizat.
- Implementarea reutilizeaza catalogul, retriever-ul si randarea listelor existente. Un task UI asociat va stabili separat prezentarea celor trei recomandari; research-ul nu decide layout-ul.
- Eficienta: `9/10 — MERITA`; calculul complet este ET-003. Costul principal este editorial, nu restructurarea codului.
- Stare: catalogul public are 24 de carti pentru cele 8 directii, Blackburn `Ethics` pentru `general_ethics` si fallback-ul general Platon `Five Dialogues` + Nagel `What Does It All Mean?`. Fallback-ul general nu inventeaza o clasificare SMS. Copertele raman fallback generic.
- Submilestone AI aprobat conditionat — legatura dintre analiza SMS si cele trei recomandari:
  - ruleaza numai dupa ce directia este confirmata ori fluxul de clarificare s-a incheiat, in acelasi apel cloud folosit deja pentru reformulare/explicatie;
  - apelul primeste inputul utilizatorului, snapshot-ul SMS, directia finala si pentru fiecare carte ID-ul stabil, rolul editorial si descrierea documentata;
  - raspunsul JSON strict contine exact cate o descriere contextualizata pentru fiecare dintre cele maximum trei ID-uri primite;
  - fiecare text face legatura dintre ceea ce SMS a inteles din intrebare si modul particular in care cartea abordeaza tema;
  - textele sunt diferentiate prin rolurile documentate atunci cand selectia contine mai multe carti;
  - AI-ul poate reformula si relationa numai informatia primita; nu poate schimba directia, selectia cartilor ori datele bibliografice si nu poate inventa continut;
  - la lipsa cheii, timeout sau output invalid, fiecare card foloseste descrierea editoriala fixa furnizata de research;
  - nu se face cate un request per carte si nu se adauga un al doilea apel cloud pentru recomandari.
- Eficienta legaturii AI: `8/10 — APROBAT CONDITIONAT`; calculul complet este ET-005. Conditiile obligatorii sunt validarea stricta si fallback-ul editorial.
- Submilestone UI asociat — card de recomandare in format editorial/comercial familiar:
  - coperta cartii in stanga, cu fallback vizual controlat daca imaginea lipseste;
  - in dreapta: titlu, autor, metadate scurte, o singura descriere contextualizata si CTA-ul;
  - pe ecrane mici, cardul se poate rearanja vertical fara pierderea ierarhiei;
  - nu separam vizual descrierea cartii de o interpretare ori motivare personalizata;
  - descrierea unica afisata este produsa controlat de AI din analiza SMS si descrierea documentata a cartii; descrierea editoriala fixa ramane fallback;
  - concordanta este garantata structural la nivelul directiei: SMS selecteaza directia, iar retriever-ul returneaza numai cartile catalogate pentru acea directie;
  - textele celor trei carduri evidentiaza diferentele dintre abordarile documentate ale cartilor, fara a pretinde diferente pe care research-ul nu le sustine;
  - research-ul catalogului trebuie sa livreze si o sursa permisa pentru coperta ori un fallback; task-ul UI implementeaza numai prezentarea si legatura cu datele existente.
- Eficienta UI editorial: `9/10 — MERITA`; calculul complet este ET-004.
- Stare: componenta reutilizabila este implementata in rezultatul analizei; foloseste descrierea AI validata cu fallback editorial, layout responsive, fallback grafic local si CTA cu tracking.
- Idee utilizator — profil cu istoric si `Cartile mele`:
  - fiecare recomandare primita se salveaza automat in `Istoric general`, chiar daca utilizatorul nu selecteaza nimic;
  - istoricul contine carti unice per utilizator: aceeasi carte nu apare ca entry duplicat daca este recomandata din nou;
  - fiecare recomandare are doua actiuni optionale: `Vreau sa citesc` si `Am citit-o`;
  - recomandarile marcate apar in profil, deasupra istoricului general, in rubrica `Cartile mele`, impartita in `Vreau sa citesc` si `Citite`;
  - rubrica `Cartile mele` apare numai dupa prima selectie explicita;
  - interesul comercial/cumpararea nu devine o stare separata; CTA-ul de cumparare ramane independent.
- Limita aprobata: nu schimbam algoritmul, nu excludem repetitiile si nu adaugam recomandari adaptive.
- Eficienta: `8/10 — MERITA` in milestone-ul login + baza de date.
- Stare: implementat; istoricul automat primeste numai rezultatele finale, iar Explore poate marca o carte fara a crea un run fals. Metadata cartii continua sa provina exclusiv din catalog.
- Intrebarea asociata: `8/10 — MERITA CONDITIONAT`, numai ca subfunctie a istoricului.
- Solutia minima recomandata: pastram prima intrebare asociata entry-ului unic al cartii. Nu pastram lista tuturor intrebarilor si nu adaugam o tabela separata de evenimente in MVP.
- Motiv: aplicatia trebuie sa ofere valoare vizibila si unui utilizator care nu vine cu o intrebare formulata.
- Stare: directia este acceptata conceptual; continutul, forma si implementarea raman de proiectat.

### B. Autentificare reala si baza de date

- Sursa: decizie directa a utilizatorului.
- Necesitate: autentificarea reala si baza de date persistenta pentru profilurile utilizatorilor sunt obligatorii pentru release.
- Cerinta confirmata: login real, sustinut de baza de date; datele de profil nu mai raman numai in `localStorage`.
- Extensie provizorie: aceeasi baza de date poate sustine profiluri, istoric si rapoarte.
- Stare: `COMPLET 2026-07-14`; login/logout real, parole hash-uite, sesiuni opace in cookie HttpOnly, rol server-side si profil persistent.
- Decizie implementata: SQLite + Drizzle pentru demo local Windows. PostgreSQL managed (inclusiv Supabase ca optiune) ramane obligatoriu pentru deploy serverless/Vercel sau B2B, deoarece fisierul SQLite local nu este partajat ori persistent intre instante.
- Backlog pentru lansare publica: inregistrare de cont, verificarea adresei de email si recuperarea parolei. Arhitectura actuala permite extensia, dar release-ul demo ramane intentionat inchis, cu utilizatori creati prin seed.

### C. Rapoarte si conversie

- Sursa: implementare existenta + feedback comercial.
- Stare actuala: localStorage si metrici demonstrative/rudimentare.
- Directie: audit si reproiectare a fluxului trafic -> analiza -> recomandare -> click -> achizitie.
- Decizie deschisa: daca rapoartele raman functie centrala si ce date reale se salveaza.

### D. Protectii AI si securitate

- Titlu de release: `Siguranta si controlul abuzului` — include limitarile tehnice si barierele impotriva utilizarii excesive ori neautorizate; nu este o lista generica de limitari ale produsului.

- Audit cod 2026-07-13 — protectii existente reale:
  - cheia Groq ramane server-side;
  - inputul semantic este verificat ca tip, gol si lungime maxima de 1500 de caractere;
  - JSON invalid, `confirmedDirection` nepermisa si flag `finalize` invalid primesc raspuns 400;
  - directia confirmata este reverificata fata de scorurile inputului;
  - apelul cloud are timeout de 8 secunde, JSON Schema strict, limite pentru output si fallback local;
  - React afiseaza textele prin interpolare normala, fara `dangerouslySetInnerHTML` identificat.
- Protectii M8 implementate 2026-07-14:
  - rate limiting SQLite atomic pentru login, analiza generala/finala AI, telemetrie, outbound si actiuni sensibile; identitati HMAC fara IP brut;
  - analiza permite maximum patru requesturi locale per flux; limitele finale sunt guest 24/minut si 80/ora, user 48/minut si 320/ora, AI guest 6/10 minute si 15/zi, AI user 24/10 minute si 60/zi;
  - epuizarea cotei AI nu abandoneaza analiza finala: SMS, recomandarile, persistenta si analytics continua cu fallback-ul local; numai limita generala a endpointului ramane hard 429;
  - body limit inainte de parsare, Content-Type, JSON strict, same-origin si raspunsuri 400/403/413/415/429;
  - bcrypt dummy, rotatie/limitare/cleanup sesiuni, autorizare server-side si link admin conditionat ca UX;
  - CSP si headere proportionale, HSTS numai production, Server Actions limitate la 16 KiB;
  - output Groq limitat, raspuns maxim 32 KiB, timeout/fallback atomic si logging fara PII;
  - diagnosticul SMS este ascuns implicit si activabil explicit numai pentru demo tehnic.
- Baza minima industry-standard de evaluat la implementare:
  1. autentificare reala, sesiuni sigure si autorizare pe server;
  2. rate limiting si cote pentru `/api/analyze`, ideal pe utilizator si secundar pe IP;
  3. limita request body, validare runtime centralizata si raspunsuri de eroare controlate;
  4. security headers, politica de origine si CSRF pentru viitoarele operatii autentificate;
  5. logging fara continut sensibil, monitorizarea costului/erorilor si secrete numai server-side;
  6. validare stricta + fallback pentru orice output AI; moderare numai daca riscurile continutului final o cer.
- Stare: `COMPLET M8 2026-07-14`; suita cumulativa DEVTOOLS, lint si build trec. Auditul are zero high/critical si trei advisories moderate tranzitive documentate, fara upgrade automat.
- Eficienta: `7/10 — NECESAR, IMPLEMENTARE MINIMA CONTROLATA`; calculul complet este ET-006. Scorul optimizeaza pachetul, nu poate elimina protectiile necesare release-ului.
- Limita MVP rezultata din test: reutilizam validarea/fallback-ul existent si adaugam rate limiting/cote, body limit, autorizare server-side, headers/CSRF adecvate si logging minim sigur. Nu construim un sistem complex de detectie antifrauda sau moderare daca riscurile release-ului nu il cer.

## Word

- Costurile AI, comparatia modelelor, traficul, conversia si protectia consumului se trateaza in analiza economica/tehnica.
- Structura finala Word se definitiveaza dupa stabilizarea functiilor aplicatiei.
- Research punctual finalizat pentru subtema economica `book discovery si sisteme de recomandare`: auditul surselor, corectiile cifrelor si bibliografia reutilizabila sunt pastrate in `frontend/devtools/word-economic-research-sources.md`. Acesta este material de fundamentare pentru o subsectiune, nu structura intregului capitol economic si nu a fost inca introdus in Word.
- Research punctual finalizat pentru interesul public fata de filosofie in 2019–2026: cresterea este sustinuta pentru esantionul selectat de audiente digitale globale (YouTube si Reddit), fara a reprezenta interesul filosofic global total. Nu poate fi atribuita pandemiei si nu demonstreaza o piata platitoare. Romania si Google Trends Romania raman context secundar. Auditul si datele sunt in `frontend/devtools/word-philosophy-interest-research.md` si `word-philosophy-interest-indicators.csv`.
- Idee aprobata pentru redactare ulterioara — `Roadmap retrospectiv si plan de dezvoltare`:
  - reconstruim si etapele deja realizate, folosind codul, checkpoint-urile si documentele existente drept dovezi;
  - reorganizam retrospectiv munca intr-o succesiune tehnica logica: fundament/nucleu SMS, clarificare, recomandari, AI cloud, UI, date persistente si hardening;
  - continuam acelasi roadmap cu milestone-urile aprobate din master to-do, dependentele si livrabilele lor;
  - folosim rezultatul in descrierea functionalitatilor, managementul proiectului/Gantt si estimarea ipotetica de resurse si costuri;
  - `Testul de eficienta` intern se traduce in limbaj academic standard: reutilizare, complexitate, efort estimat, dependente, risc, testabilitate si cost marginal. Nu mentionam unitati de lucru Codex si nu sugeram ca scorul genereaza automat cod;
  - nu prezentam o cronologie inventata drept istoric factual. In Word o denumim explicit planificare retrospectiva/rationalizare a ciclului de dezvoltare, iar datele calendaristice reale se folosesc numai unde pot fi sustinute.
- Pozitie propusa in Word: subcapitol in `Managementul proiectului, cerinte, resurse si Gantt`, cu trimiteri spre descrierea tehnica a functionalitatilor si analiza costurilor.
