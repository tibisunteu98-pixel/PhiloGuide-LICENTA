# Keyword Context Research v1 (Titles + Summaries)

## Obiectiv
Sa documentam acelasi keyword in registre diferite, folosind predominant titluri si rezumate de lucrari filosofice cunoscute.

## Keyword: `sens`

### Registru A - existential (sensul vietii)
- Example source:
  - *The Myth of Sisyphus* (Camus) - tratat despre absurdul vietii si problema sensului.
  - *Man's Search for Meaning* (Frankl) - sensul ca orientare existentiala.
- Interpretare in clasificare:
  - candidate category: `meaning`
  - high confidence daca apar co-ocurente precum `viata`, `absurd`, `rost`, `scop`.

### Registru B - semantic/lingvistic (sensul unui cuvant/propozitii)
- Example source:
  - Frege, *On Sense and Reference*.
  - SEP, *Theories of Meaning* (sens vs referinta, contexte non-extensionale).
- Interpretare in clasificare:
  - nu este automat `meaning` existential.
  - penalizare pentru `meaning` cand apar termeni ca `cuvant`, `propozitie`, `definitie`, `semantic`, `limbaj`.

### Registru C - axiologic/moral (sensul lui "bine" si "rau")
- Example source:
  - Nietzsche, *Beyond Good and Evil*.
- Interpretare in clasificare:
  - daca apar `bine`, `rau`, `moral`, `datorie`, orientarea merge spre `ethics`.

## Keyword: `libertate`

### Registru A - metafizic (liber arbitru / determinism)
- Example source:
  - SEP, *Free Will* (compatibilism, incompatibilism, raportul cu responsabilitatea morala).
- Interpretare:
  - category: `freedom`
  - semnale puternice: `liber arbitru`, `determinism`, `pot alege altfel`.

### Registru B - politico-juridic (libertati civile)
- Example source:
  - Mill, *On Liberty* (principiul vatamarii/harm principle).
- Interpretare:
  - category poate ramane `freedom`, dar cu nota de sub-context politic/juridic.
  - semnale: `stat`, `lege`, `drepturi`, `cenzura`, `guvern`.

## Keyword: `responsabilitate`

### Registru A - moral individual
- Example source:
  - IEP, *Responsibility* (agency, retrospective, prospective responsibility).
- Interpretare:
  - de regula `ethics` sau `freedom`, in functie de co-ocurenta cu `alegere`, `vina`, `pedeapsa`, `datorie`.

### Registru B - institutional/roluri
- Example source:
  - IEP explica explicit "prospective responsibility" in roluri sociale/profesionale.
- Interpretare:
  - daca apar termeni de rol (`medic`, `profesor`, `institutie`), creste probabilitatea de `ethics` aplicat.

## Keyword: `dreptate/justitie`

### Registru A - etic/politic clasic
- Example source:
  - Plato, *The Republic* (justitie etica + politica).
- Interpretare:
  - `ethics` cu sub-context politic.

### Registru B - teoria echitatii moderne
- Example source:
  - Rawls, *A Theory of Justice* (justice as fairness, rights/liberties, veil of ignorance).
- Interpretare:
  - `ethics` sau `general` in functie de intrebare; daca apar `drepturi`, `echitate`, `distributie`, scor etic creste.

## Ce schimbam in keyword bag din acest research
1. Nu tratam `sens` ca trigger unic pentru existentialism.
2. Adaugam reguli de conflict de context pentru registrul semantic.
3. Adaugam note de sub-context (ex: libertate politico-juridica vs metafizica).
4. Folosim fallback `general` cand scorurile sunt apropiate.

## Surse folosite
- SEP - The Meaning of Life: https://plato.stanford.edu/entries/life-meaning/
- SEP - Free Will (archive): https://plato.stanford.edu/archives/spr2023/entries/freewill/
- SEP - Theories of Meaning: https://plato.stanford.edu/entries/meaning/
- IEP - Responsibility: https://iep.utm.edu/responsi/
- Britannica - The Myth of Sisyphus: https://www.britannica.com/topic/The-Myth-of-Sisyphus
- Britannica - On Liberty: https://www.britannica.com/topic/On-Liberty
- Britannica - The Republic: https://www.britannica.com/topic/The-Republic
- Britannica - Leviathan: https://www.britannica.com/topic/Leviathan-by-Hobbes
- Britannica - A Theory of Justice: https://www.britannica.com/topic/A-Theory-of-Justice
- Britannica - Semantics (Frege and meaning): https://www.britannica.com/science/semantics/Historical-and-contemporary-theories-of-meaning

---

## Research suplimentar: Dialogurile lui Platon (cu Socrate)

### 1) Ce lucrari/dialoguri sunt relevante pentru noi
Pentru fluxul aplicatiei (intrebari morale, libertate, sens, justificare), cele mai utile sunt:
- **Apology, Crito, Euthyphro** (axa Socrate: piety, datorie, lege, justificare),
- **Gorgias, Protagoras, Meno** (argumentare, virtute, educabilitatea virtutii),
- **Republic (mai ales Book I)** (dreptate, definire de concepte, trecerea de la stil socratic la constructie doctrinara mai ampla).

### 2) Critica academica relevanta (pentru calibrare de keyword-uri)
- **Socratic problem**: diferentierea intre "Socrate istoric" si "Socrate personaj" este disputata; util pentru noi deoarece evita suprasimplificari de tip "un termen = o doctrina".
- **Early vs Middle vs Late dialogues**: in dialogurile timpurii apar mai des refutari si finaluri aporetice (fara concluzie finala), in cele de mijloc/mai tarzii apar mai multe pozitii constructive.
- **Implicatie pentru NLP-ul nostru**: acelasi termen poate aparea in registre diferite (moral, politic, semantic), deci trebuie context scoring, nu trigger unic.

### 3) Keyword-uri utile extrase din aceasta pista
- pentru etica/deontic: `dator`, `oblig`, `lege`, `justific`, `drept`, `nedrept`
- pentru metoda socratica: `definitie`, `ce este`, `criteriu`, `contradictie`, `argument`
- pentru libertate/politic: `libert`, `cetate`, `lege`, `ordine`

### 4) Deontologia - categorie noua sau nu?
Recomandare v1:
- **NU** adaugam acum deontologia ca **categorie principala separata**.
- O tratam ca **sub-eticheta in `ethics`** (deontic mode), detectata de termeni de tip `datorie`, `obligatie`, `regula`, `interdictie`, `permisiune`.

Motiv:
1. e mai robust pentru MVP-ul actual (evitam fragmentare prematura),
2. pastreaza explicabilitatea scorurilor,
3. permite extindere ulterioara fara sa rupem pipeline-ul.

Propunere de extensie simpla:
- `ethics_subtag = "deontic" | "consequential" | "virtue" | "general"`
- activat doar cand exista suficiente indicii de sub-registru.

## Surse suplimentare (Platon + Socrate + deontologie)
- SEP - Plato: https://plato.stanford.edu/entries/plato/
- SEP (Archive) - Socrates: https://plato.stanford.edu/archives/spr2020/entries/socrates/index.html
- IEP - Plato: https://iep.utm.edu/2011/plato/
- IEP - The Republic: https://iep.utm.edu/page/republic/
- Britannica - Plato (early dialogues): https://www.britannica.com/biography/Plato/Early-dialogues
- Britannica - Euthyphro: https://www.britannica.com/topic/Euthyphro
- SEP - Deontological Ethics: https://plato.stanford.edu/entries/ethics-deontological/index.html
- Britannica - Deontological ethics: https://www.britannica.com/topic/deontological-ethics
