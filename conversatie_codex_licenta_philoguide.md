# Conversatie Codex - Licenta PhiloGuide

> Nota: acest fisier este un jurnal reconstruit din contextul disponibil in conversatia curenta. Nu este un export tehnic 1:1 al tuturor mesajelor din interfata Codex. Pentru un transcript complet exact, trebuie folosit exportul/copy transcript din aplicatie, daca exista.

## Context general

Proiectul de licenta este o aplicatie web bazata pe AI/LLM, numita `PhiloGuide`, destinata ghidarii intrebarilor filosofice formulate in limbaj natural catre concepte filosofice, intrebari mai clare si recomandari de carti/surse.

Utilizatorul este student la Universitatea Romano-Americana, domeniul informatica/economie, si doreste un produs demonstrabil plus o parte scrisa in limba romana.

## Surse incarcate si folosite ca orientare

- Ghidul oficial de licenta al universitatii.
- O lucrare de licenta exemplu, folosita doar orientativ pentru structura si stil, nu ca sursa de continut.
- Exporturi Notion cu instructiuni ale profesorului.
- Surse academice si profesionale pentru keyword-uri filosofice si analiza de piata.

## Directii stabilite

- Lucrarea scrisa va fi exclusiv in romana.
- Sursele Notion sunt folosite intern, dar nu citate ca surse oficiale in text.
- Singura sursa institutionala oficiala citabila ca cerinta este ghidul universitatii.
- Aplicatia trebuie prezentata ca produs final in Word, chiar daca implementarea este in lucru.
- Nu se fac decizii executive sau modificari de cod/Word fara acord explicit atunci cand utilizatorul cere doar explicatii.

## Stack tehnic folosit pana acum

- `TypeScript`: limbajul principal al aplicatiei.
- `React`: interfața vizuala.
- `Next.js`: framework pentru frontend si API route.
- `Tailwind CSS`: stilizare rapida a interfetei.
- `localStorage`: demo pentru sesiune, roluri si analytics locale.

## Functionalitati implementate in aplicatie

- Pagina principala cu input pentru gand/intrebare filosofica.
- API route `/api/analyze`.
- Analiza locala bazata pe reguli.
- Sistem de roluri: `guest`, `user`, `admin`.
- Login local demo.
- Profil utilizator.
- Pagina `Admin Reports`.
- Rapoarte locale pentru:
  - vizite;
  - utilizatori unici;
  - cereri de analiza;
  - recomandari afisate;
  - clickuri pe affiliate links;
  - cumparari atribuite simulate;
  - rata de conversie;
  - venit estimat din comision.

## Concept central nou: SMS

In conversatie s-a stabilit ca termenul intern `SMS` inseamna:

**Semantic Mapping System** / **sistem de mapare semantica**.

SMS-ul reprezinta sistemul care face maparea din limbaj colocvial catre concepte filosofice prin:

- keyword-uri;
- expresii colocviale;
- ponderi / weight-uri;
- contexte;
- conflicte;
- contra-weight-uri;
- confidence;
- mapare spre concepte interne.

Termenul `SMS` este folosit intern intre utilizator si Codex. In lucrare, termenul recomandat este `sistem de mapare semantica`.

## Logica SMS implementata

S-a creat fisierul:

`frontend/src/lib/semantic-mapping.ts`

Acesta include:

- semnale colocviale;
- concepte interne;
- reguli de context;
- conflicte semantice;
- calcul de scor;
- nivel de confidence: `low`, `medium`, `high`.

Exemple de expresii colocviale introduse:

- `puteam face altfel`
- `nu am avut de ales`
- `am ales eu`
- `e vina mea`
- `ce rost are`
- `nimic nu conteaza`
- `e bine sa`
- `am voie sa`
- `nu e drept`

Concepte interne:

- `free_will`
- `personal_responsibility`
- `external_constraint`
- `existential_meaning`
- `practical_purpose`
- `semantic_meaning`
- `moral_judgment`
- `moral_permission`
- `justice_or_fairness`

Conflicte importante:

- `sens semantic vs sens existential`
- `bine ca stare personala vs bine moral`
- `libertate politico-juridica vs liber arbitru`
- `drept juridic vs dreptate morala`

## Exemple de intrebari pentru demo SMS

1. `Daca nu puteam face altfel, mai e vina mea?`
2. `Care este sensul cuvantului drept?`
3. `Ce rost are sa continui daca nimic nu conteaza?`
4. `Ma simt bine azi, dar nu stiu daca e moral ce fac.`
5. `Nu e drept sa fiu obligat sa aleg asta.`
6. `Am voie sa mint daca asta protejeaza pe cineva?`
7. `Simt ca familia si educatia mea ma controleaza si nu aleg cu adevarat.`
8. `Are rost sa invat filosofie daca nu ma ajuta practic?`
9. `Este corect sa incalc o regula daca rezultatul este mai bun pentru toti?`
10. `Sunt liber daca statul imi limiteaza alegerile prin lege?`

## Directia AI/LLM stabilita

Utilizatorul a clarificat ca AI-ul nu trebuie sa fie doar un chatbot liber. Modelul dorit este:

1. aplicatia construieste manual un SMS initial;
2. SMS-ul traduce limbajul colocvial in categorii/concepte filosofice;
3. un LLM este folosit ulterior pentru doua roluri:
   - interpretarea intrebarilor utilizatorilor intr-un cadru controlat;
   - extinderea asistata a SMS-ului prin propuneri de termeni, contexte, conflicte si reguli noi;
4. propunerile LLM-ului trebuie validate, nu introduse automat.

Formula conceptuala:

```text
Surse sigure filosofice
        ↓
Retriever / cautare in surse
        ↓
LLM controlat
        ↓
Propuneri de keyword-uri, conflicte, contexte, weight-uri
        ↓
Validare umana / admin
        ↓
SMS extins
        ↓
Analyzer mai robust
        ↓
Raspuns si recomandari pentru utilizator
```

## Tehnologie AI discutata

Variante locale:

- Ollama + modele mici, de exemplu `qwen2.5:3b`, avand in vedere calculatorul cu 8 GB RAM.
- Modele locale mai mari au fost considerate prea grele pentru hardware-ul actual.

Variante cloud:

- OpenAI API;
- Mistral API;
- alte servicii cloud LLM.

Directia preferata pentru calitate:

- cloud API pentru LLM;
- output structurat;
- reguli locale SMS ca strat de control;
- RAG ulterior pentru surse filosofice.

## Notiuni explicate utilizatorului

- API = punct de comunicare intre UI si logica aplicatiei.
- Endpoint = adresa interna unde se trimite cererea, de exemplu `/api/analyze`.
- JSON = format structurat de date trimis intre API si UI.
- LLM = Large Language Model.
- MVP = Minimum Viable Product.
- RAG = Retrieval-Augmented Generation, adica modelul raspunde pe baza unor surse recuperate dintr-o baza controlata.
- Ollama = aplicatie pentru rularea locala a modelelor LLM.
- Apache 2.0 = licenta permisiva pentru software/modele.

## Parte scrisa / Word

Documentul principal de licenta este:

`thesis-writing/Licenta_Draft_Master_v2_actualizat.docx`

S-au lucrat in special:

- introducerea;
- capitolul 1;
- capitolul 2;
- analiza pietei;
- modelul de afaceri;
- planul de marketing;
- analiza costurilor;
- concluzia economica.

Directie economica stabilita:

- aplicatia este standalone ca acces public, dar justificarea economica principala este B2B;
- parteneri: edituri, librarii, platforme online de carte;
- monetizare: affiliate links;
- rapoarte: conversii, clickuri, achizitii atribuite.

## UI si prezentare

S-au facut schimbari rapide:

- titlul aplicatiei este `PhiloGuide`;
- s-a eliminat textul de tip `AI integration stage`, fiind considerat irelevant pentru produsul final;
- s-a facut un cleanup vizual usor pentru pagina principala;
- s-a recomandat folosirea unui desktop curat pentru prezentare.

## Probleme si limitari notate

- Nu exista repo git activ in folderul proiectului.
- `node_modules` si `.next` sunt generate si nu trebuie tratate ca logica scrisa de noi.
- Exista istoric de probleme cu diacritice/mojibake; in UI se prefera momentan ASCII.
- Autentificarea este demo/localStorage, nu autentificare reala.
- Rapoartele sunt locale/simulate, dar utile pentru demo.
- Integrarea LLM reala nu este inca implementata.

## Recomandare de continuare

Urmatorii pasi probabili:

1. testarea SMS cu intrebarile demo;
2. rafinarea weight-urilor si conflictelor;
3. imbunatatirea UI pentru prezentare;
4. pregatirea unei rute/API pentru provider LLM cloud;
5. crearea unei baze initiale de surse filosofice;
6. definirea unui format JSON pentru raspunsul LLM;
7. eventual ecran admin pentru propuneri de extindere SMS generate de LLM.
