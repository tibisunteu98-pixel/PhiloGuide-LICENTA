# Reguli de lucru PhiloGuide

## Separarea DEVTOOLS de produs

Orice cod, script, pagina, fixture, raport sau document creat numai pentru testare,
diagnostic, automatizare ori colaborarea cu Codex trebuie marcat si izolat ca
`DEVTOOLS`.

Conventia obligatorie:

- fisierele interne ale frontend-ului se pun in `frontend/devtools/`;
- comenzile interne din `package.json` folosesc prefixul `dev:`;
- fisierele interne incep cu un comentariu `DEVTOOLS` atunci cand formatul permite;
- codul public din `frontend/src/` nu importa nimic din `frontend/devtools/`;
- rutele sau interfetele interne, daca vor exista, trebuie sa fie dezactivate in
  build-ul public si marcate vizibil `DEVTOOLS`;
- uneltele se pastreaza pentru dezvoltari viitoare; nu se sterg automat la livrare;
- inainte de livrare se verifica doar ca DEVTOOLS nu sunt expuse sau incluse in
  experienta publica.

Nu modifica fisierele Word sau codul aplicatiei atunci cand utilizatorul cere doar
o explicatie. Pentru modificari ample, explica mai intai efectul si scopul.

## Organizarea task-urilor Codex

- task-ul principal coordoneaza proiectul, iar task-urile tematice separa SMS,
  documentatia Word, interfata si celelalte segmente;
- task-urile PhiloGuide trebuie create in proiectul local `LICENTA`;
- nu folosi optiunea de pin pentru aceste task-uri: in interfata Codex, task-urile
  fixate ies vizual din grupul proiectului `LICENTA`;
- fiecare task tematic trebuie sa indice task-ul principal si checkpoint-ul de la
  care porneste.
- pentru implementarea master to-do-ului, task-ul principal coordoneaza ordinea,
  aprobarile si criteriile de acceptare, dar foloseste obligatoriu task-urile
  tematice relevante pentru activitatea lor: Research general pentru continut si
  surse, Dezvoltare SMS pentru logica semantica, Integrare AI cloud pentru
  contractul/providerul AI, Intrebarea de clarificare pentru fluxul Da/Nu, UI si
  prezentare pentru interfata, iar Documentatie Word pentru lucrare;
- task-ul principal nu dubleaza izolat munca unui task tematic: ii transmite
  checkpoint-ul, citeste rezultatul, integreaza modificarile in ordinea generala
  si reruleaza validarile proiectului.
