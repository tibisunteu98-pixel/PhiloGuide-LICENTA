# Stadiu prezentare - 4 iunie 2026

## Rezumat aplicatie
Aplicatia este un prototip web functional pentru ghidarea intrebarilor filosofice si recomandarea de surse de lectura.

Flux demonstrabil:
1. utilizatorul introduce o intrebare in limbaj natural;
2. UI-ul trimite intrebarea catre endpoint-ul `/api/analyze`;
3. API-ul ruleaza analiza locala;
4. sistemul returneaza categorie, intent, explicatie, intrebari ghidate, surse si status de integrare AI.

## Ce exista in cod
- Next.js + TypeScript;
- API route pentru analiza;
- clasificare pe categorii: `freedom`, `meaning`, `ethics`, `general`;
- detectie intent: `definitional`, `normative`, `practical`, `reflective`;
- subtag etic: `deontic`, `consequential`, `virtue`, `general`;
- catalog mock de carti;
- roluri, login local, profil, admin reports;
- status vizibil pentru integrare AI.

## Cum povestim integrarea AI
Aplicatia nu introduce agentul AI peste un gol tehnic, ci peste un pipeline deja structurat.

Layer local actual:
- normalizeaza intrebarea;
- calculeaza scoruri;
- detecteaza intentia;
- returneaza surse candidate;
- produce context explicabil.

Layer AI propus:
- primeste contextul local;
- reformuleaza semantic intrebarea;
- cauta in surse prin file search/vector store;
- returneaza recomandari explicate in format JSON.

Stack recomandat:
- OpenAI Responses API;
- file_search + vector store pentru surse;
- structured JSON output;
- optional Agents SDK mai tarziu, daca apar mai multe unelte sau agenti specializati.

## Ce s-a adaugat in Word
- Capitolul 3: planificarea si managementul proiectului;
- Capitolul 4: arhitectura tehnica si pregatirea integrarii cu agent AI;
- reparat paragraful de monetizare cu `affiliate links`;
- adaugate surse OpenAI in `surse.md`.

## Demo rapid recomandat
1. Deschide `http://localhost:3000`.
2. Introdu: `E corect sa mint ca sa protejez pe cineva?`
3. Arata categoria `ethics`, intentul `normative` si `AI integration stage`.
4. Deschide pagina admin reports.
5. Arata in Word Capitolul 3 si Capitolul 4.
