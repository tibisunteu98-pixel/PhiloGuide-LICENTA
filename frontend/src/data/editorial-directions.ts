import { PhilosophicalDirection } from "@/lib/philosophical-directions";

export type EditorialDirection = {
  id: PhilosophicalDirection;
  kind: "philosophicalDirection" | "editorialProblemArea";
  title: string;
  summary: string;
  concepts: readonly [string, string, string, string, string];
  starters: readonly [string, string];
  academicUrl: string;
  boundary: string;
};

export const editorialDirections: readonly EditorialDirection[] = [
  {
    id: "existentialism_absurd",
    kind: "philosophicalDirection",
    title: "Sens, existenta si absurd",
    summary: "Uneori viata pare sa nu vina cu instructiuni sau cu un sens gata facut. Aceasta directie cerceteaza cum traim atunci cand trebuie sa ne alegem singuri valorile, proiectele si felul de a fi. Libertatea poate deschide posibilitati, dar aduce si raspundere, neliniste sau sentimentul absurdului. Intrebarea centrala nu este doar «care este sensul vietii?», ci si cum putem construi un sens prin alegeri si implicare, chiar intr-o lume nesigura.",
    concepts: ["sens", "absurd", "libertate", "alegere", "autenticitate"],
    starters: ["Cum imi gasesc un sens cand nimic nu pare sa conteze?", "Daca nu exista un drum prestabilit, cum aleg ce fac cu viata mea?"],
    academicUrl: "https://plato.stanford.edu/entries/existentialism/",
    boundary: "Nu acopera automat depresia clinica si nici orice intrebare vaga despre fericire.",
  },
  {
    id: "stoicism",
    kind: "philosophicalDirection",
    title: "Ce depinde de mine",
    summary: "Stoicismul intreaba cum putem trai bine intr-o lume in care multe lucruri nu sunt sub controlul nostru. Accentul cade pe judecati, alegeri, caracter si felul in care raspundem evenimentelor, nu pe eliminarea tuturor emotiilor. Traditia leaga etica de o viziune mai ampla despre ratiune, natura si comunitate. In practica, ajuta la diferentierea dintre ceea ce putem influenta si ceea ce trebuie acceptat fara a renunta la actiunea responsabila.",
    concepts: ["control", "judecata", "virtute", "acceptare", "reactie"],
    starters: ["Cum ma opresc din a ma consuma pentru ceva ce nu pot controla?", "Ce tine de mine in situatia asta si ce nu?"],
    academicUrl: "https://plato.stanford.edu/entries/stoicism/",
    boundary: "Nu inseamna reprimarea emotiilor, pasivitate sau simplul «gandeste pozitiv».",
  },
  {
    id: "free_will_determinism",
    kind: "philosophicalDirection",
    title: "Alegere, cauze si responsabilitate",
    summary: "Aceasta directie cerceteaza in ce sens alegerile ne apartin daca ele sunt influentate de caracter, educatie, biologie si imprejurari. Unele teorii sustin ca libertatea poate exista chiar intr-o lume guvernata de cauze; altele cer posibilitatea reala de a fi ales altfel sau contesta existenta liberului arbitru. Miza nu este doar metafizica: de raspuns depind felul in care intelegem vina, meritul, schimbarea personala si responsabilitatea pentru propriile actiuni.",
    concepts: ["liber arbitru", "determinism", "control", "alternative", "responsabilitate"],
    starters: ["Am ales eu cu adevarat sau m-au impins toate imprejurarile?", "Pot fi vinovat daca, in situatia mea, nu puteam proceda altfel?"],
    academicUrl: "https://plato.stanford.edu/entries/freewill/",
    boundary: "Nu este despre libertatea politica si nu este identica cu acceptarea stoica.",
  },
  {
    id: "deontology",
    kind: "philosophicalDirection",
    title: "Reguli, datorii si limite morale",
    summary: "Deontologia evalueaza actiunile prin ceea ce este cerut, permis sau interzis moral, nu numai prin rezultatul produs. Unele reguli protejeaza persoanele si pun limite lucrurilor pe care le putem face chiar pentru un scop bun. Directia include teorii diferite: unele pornesc de la principii universalizabile, altele de la drepturi sau mai multe datorii care pot intra in conflict. Intrebarea tipica este daca exista ceva ce trebuie respectat indiferent de avantajele incalcarii sale.",
    concepts: ["datorie", "regula", "drepturi", "principiu", "interdictie"],
    starters: ["E gresit sa incalc regula chiar daca ar iesi mai bine pentru toti?", "Exista lucruri pe care nu ar trebui sa le fac indiferent de rezultat?"],
    academicUrl: "https://plato.stanford.edu/entries/ethics-deontological/",
    boundary: "Nu inseamna obedienta oarba fata de orice regula sociala sau juridica.",
  },
  {
    id: "consequentialism",
    kind: "philosophicalDirection",
    title: "Conteaza rezultatul",
    summary: "Consecintialismul judeca alegerile in functie de consecintele lor. O actiune este evaluata prin binele si raul pe care le produce, pentru cine si cu ce probabilitate. Utilitarismul este forma cea mai cunoscuta, dar nu toate teoriile consecintialiste definesc binele doar ca placere sau fericire. Problemele apar cand rezultatele sunt incerte, cand binele majoritatii afecteaza o persoana sau cand trebuie comparate efecte foarte diferite pe termen scurt si lung.",
    concepts: ["consecinte", "bunastare", "efecte", "costuri", "rezultat"],
    starters: ["Ar trebui sa aleg varianta care face cel mai mult bine, chiar daca incalc o regula?", "Cum compar doua alegeri cand ambele ajuta si ranesc oameni?"],
    academicUrl: "https://plato.stanford.edu/entries/consequentialism/",
    boundary: "Nu afirma automat ca «scopul scuza orice mijloc» si nu este sinonim cu egoismul.",
  },
  {
    id: "virtue_ethics",
    kind: "philosophicalDirection",
    title: "Caracter si viata buna",
    summary: "Etica virtutii muta atentia de la o regula izolata sau un calcul al efectelor catre persoana care actioneaza. Intreaba ce fel de om devenim prin alegerile repetate si ce trasaturi ne ajuta sa traim bine: curaj, cumpatare, dreptate, generozitate sau intelepciune practica. O decizie buna depinde si de context, motivatie si discernamant. Virtutile nu sunt simple etichete, ci deprinderi formate si exersate de-a lungul vietii.",
    concepts: ["caracter", "virtute", "obicei", "discernamant", "inflorire"],
    starters: ["Ce ar face in situatia asta un om curajos si cumpatat?", "Ce fel de persoana devin daca aleg mereu asa?"],
    academicUrl: "https://plato.stanford.edu/entries/ethics-virtue/",
    boundary: "Nu este doar dezvoltare personala si nu ofera intotdeauna o regula unica pentru cazurile dificile.",
  },
  {
    id: "skepticism_knowledge",
    kind: "philosophicalDirection",
    title: "Ce pot sa stiu?",
    summary: "Aceasta directie examineaza cand o convingere devine cunoastere si ce justificari avem pentru lucrurile pe care le credem. Scepticismul filosofic testeaza afirmatiile aparent sigure: putem exclude eroarea, manipularea sau o explicatie alternativa? Scopul nu este neaparat sa nege orice adevar, ci sa clarifice standardele dovezii, limitele certitudinii si motivele pentru care unele credinte sunt mai bine intemeiate decat altele. Include perceptia, marturia, memoria, rationamentul si indoiala sistematica.",
    concepts: ["cunoastere", "justificare", "dovada", "certitudine", "indoiala"],
    starters: ["De unde stiu ca nu ma insel, chiar daca sunt foarte sigur?", "Ce dovada ar fi suficienta ca sa spun ca stiu, nu doar ca presupun?"],
    academicUrl: "https://plato.stanford.edu/entries/skepticism/",
    boundary: "Nu este simpla indecizie, suspiciunea fata de o persoana sau negarea arbitrara a faptelor.",
  },
  {
    id: "justice_social_liberty",
    kind: "philosophicalDirection",
    title: "Dreptate, libertate si reguli sociale",
    summary: "Aceasta directie priveste modul in care institutiile, legile si practicile sociale impart libertati, oportunitati, drepturi, resurse si responsabilitati. Intreaba ce li se cuvine oamenilor, ce inegalitati pot fi justificate si cat poate interveni statul fara a incalca libertatea individuala. Include dreptatea distributiva, egalitatea, recunoasterea si procedurile echitabile. Accentul cade pe relatii si structuri sociale, nu doar pe faptul ca o persoana s-a purtat frumos sau urat cu alta.",
    concepts: ["dreptate", "libertate", "egalitate", "drepturi", "distributie"],
    starters: ["E corect ca unii sa aiba mult mai mult daca regulile au fost aceleasi?", "Cand e justificat ca statul sa limiteze libertatea cuiva?"],
    academicUrl: "https://plato.stanford.edu/entries/justice/",
    boundary: "Nu include automat orice conflict interpersonal; trebuie sa existe o miza de drepturi, institutii, distributie sau libertate social-politica.",
  },
  {
    id: "general_ethics",
    kind: "editorialProblemArea",
    title: "Intrebari generale de etica",
    summary: "Unele intrebari sunt clar morale inainte de a indica o anumita teorie: este bine sa mint, sunt obligat sa ajut, pot rani pe cineva sau cand este justificata iertarea? Aceasta arie porneste de la judecatile cotidiene despre bine si rau, permisiune, vina, responsabilitate si relatia cu ceilalti. Ea ajuta utilizatorul sa identifice motivele relevante si tensiunile dintr-o situatie, inainte de a trece, daca este necesar, la reguli, consecinte, caracter sau dreptate sociala.",
    concepts: ["bine si rau", "permisiune morala", "responsabilitate", "vatamare", "relatia cu ceilalti"],
    starters: ["Este gresit sa mint chiar si atunci cand situatia pare neimportanta?", "Cand sunt obligat sa ajut pe cineva?"],
    academicUrl: "https://www.rep.routledge.com/articles/overview/ethics/v-1/sections/ethical-concepts-and-ethical-theories",
    boundary: "Este o arie editoriala de orientare, nu o scoala filosofica si nu furnizeaza singura un criteriu unic de decizie.",
  },
] as const;

export const editorialDirectionsById = Object.fromEntries(
  editorialDirections.map((direction) => [direction.id, direction]),
) as Record<PhilosophicalDirection, EditorialDirection>;
