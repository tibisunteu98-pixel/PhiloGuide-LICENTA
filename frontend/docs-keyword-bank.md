# Keyword Bank v1 (RO) - Research-backed

## Scop
Acest document defineste un `keyword bank` pentru clasificarea intrebarilor filosofice in MVP:
- `freedom`
- `meaning`
- `ethics`
- `general`

Documentul este gandit pentru pipeline-ul actual pe reguli si pentru tranzitia ulterioara spre integrare LLM.

## Metoda de selectie
Am folosit:
1. terminologie filosofica standard (surse academice primare),
2. mapare pe teme relevante pentru produs,
3. reguli de dezambiguizare pentru termeni cu risc mare de fals pozitiv (ex: "sens"),
4. verificare in registre diferite, predominant din titluri si rezumate de lucrari cunoscute.

Research complementar (track B, bazat pe cerinta ta) este documentat separat aici:
- `docs-keyword-context-research.md`

## Categorii si semnale

### 1) `freedom` (libertate / determinism / responsabilitate)
High-signal stems:
- `libert`
- `determin`
- `aleg`
- `voin`
- `responsabil`
- `constrang`
- `cauzal`
- `compatibil`
- `incompatibil`

Context boost phrases:
- `liber arbitru`
- `pot alege altfel`
- `suntem determinati`
- `responsabil moral`

### 2) `meaning` (sensul vietii / scop / absurd)
High-signal stems:
- `sens`
- `viat`
- `scop`
- `rost`
- `absurd`
- `existen`
- `gol`
- `implin`
- `nihil`

Context boost phrases:
- `sensul vietii`
- `ce rost are`
- `de ce traim`
- `nimic nu are sens`

### 3) `ethics` (bine/rau, criterii morale)
High-signal stems:
- `moral`
- `bine`
- `rau`
- `dator`
- `oblig`
- `consecint`
- `virtu`
- `dreptate`
- `justific`

Context boost phrases:
- `este moral sa`
- `este corect sa`
- `am voie sa`
- `dupa ce criteriu`

### 4) `general`
Fallback cand:
- scorul maxim este mic,
- scorurile categoriilor sunt apropiate,
- nu exista indicii tematice clare.

## Dezambiguizare (foarte important)

### Regula A: "sens" existential vs semantic
Daca apare `sens`, dar si termeni de limbaj:
- `cuvant`, `propozitie`, `definitie`, `semnificatie`, `text`, `gramatica`
atunci penalizeaza `meaning` (nu e automat intrebare existentiala).

### Regula B: libertate politica/juridica vs libertate metafizica
Daca apar:
- `stat`, `constitutie`, `drept civil`, `lege`, `guvern`
eticheteaza subtema social-politica (ramane posibil `freedom`, dar cu confidence mai mic pe axa metafizica).

### Regula C: negatie explicita
Detecteaza:
- `nu`, `nici`, `fara`
si aplica regula de context, nu doar keyword presence.

### Regula D: forma de intrebare
Daca inputul este descriptiv, nu interogativ (fara intentie de intrebare), evita over-classification.

## Scoring propus (v1)
- high-signal stem: `+1 ... +3` (ponderat in functie de puterea semnalului)
- boost phrase: `+3 ... +4`
- context conflict (dezambiguizare): `-3`
- negatie neprocesata pe termen critic: `-1`

In caz de egalitate:
1. daca diferenta intre primele 2 scoruri este mica, fallback `general`,
2. altfel foloseste categoria cu scor dominant.

## Ce folosim acum vs mai tarziu
- Acum: keyword+context scoring (determinist, explicabil).
- Mai tarziu: LLM pentru interpretare semantica profunda, pastrand acest layer pentru control si audit.

## Nota despre deontologie (actualizare)
- Nu introducem inca `deontology` ca **categorie principala separata**.
- O tratam ca sub-registru in `ethics` (deontic), detectat prin termeni precum:
  - `dator`, `oblig`, `interzis`, `permite`, `regula`, `principiu`
- Motiv: MVP-ul ramane stabil si explicabil; extinderea la subtag-uri etice se poate face incremental.

## Surse (pentru selectie de termeni si axe conceptuale)
1. Stanford Encyclopedia of Philosophy - Free Will  
https://plato.stanford.edu/archives/spr2023/entries/freewill/

2. Stanford Encyclopedia of Philosophy - The Meaning of Life  
https://plato.stanford.edu/entries/life-meaning/

3. Stanford Encyclopedia of Philosophy - Moral Theory  
https://plato.stanford.edu/entries/moral-theory/

4. Stanford Encyclopedia of Philosophy - Virtue Ethics  
https://plato.stanford.edu/entries/ethics-virtue/

5. Internet Encyclopedia of Philosophy - Responsibility  
https://iep.utm.edu/responsi/

6. Snowball - Romanian stemming algorithm (pentru normalizare/stemming orientativ)  
https://snowballstem.org/algorithms/romanian/stemmer.html

7. spaCy models & Romanian pipelines (pentru etapa ulterioara NLP)  
https://spacy.io/models/
