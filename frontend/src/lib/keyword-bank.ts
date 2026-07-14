import { Category } from "@/lib/source-retriever";

export type KeywordSignal = {
  term: string;
  weight: number;
};

export type PhraseSignal = {
  phrase: string;
  weight: number;
};

export const KEYWORD_SIGNALS: Record<Category, KeywordSignal[]> = {
  freedom: [
    { term: "libert", weight: 1 },
    { term: "liber", weight: 1 },
    { term: "determin", weight: 3 },
    { term: "voin", weight: 2 },
    { term: "aleg", weight: 1 },
    { term: "responsabil", weight: 2 },
    { term: "cauzal", weight: 2 },
    { term: "constrang", weight: 2 },
    { term: "control", weight: 1 },
    { term: "influent", weight: 1 },
    { term: "decid", weight: 2 },
    { term: "autonom", weight: 2 },
    { term: "compatibil", weight: 1 },
    { term: "incompatibil", weight: 1 },
  ],
  meaning: [
    { term: "sens", weight: 1 },
    { term: "viat", weight: 3 },
    { term: "scop", weight: 2 },
    { term: "rost", weight: 2 },
    { term: "absurd", weight: 2 },
    { term: "existen", weight: 2 },
    { term: "gol", weight: 1 },
    { term: "implin", weight: 1 },
    { term: "nihil", weight: 1 },
    { term: "moarte", weight: 2 },
    { term: "autentic", weight: 3 },
    { term: "alienare", weight: 2 },
    { term: "conteaza", weight: 2 },
    { term: "valoare", weight: 1 },
    { term: "motiv", weight: 1 },
  ],
  ethics: [
    { term: "moral", weight: 3 },
    { term: "bine", weight: 1 },
    { term: "rau", weight: 1 },
    { term: "dator", weight: 2 },
    { term: "oblig", weight: 2 },
    { term: "drept", weight: 1 },
    { term: "nedrept", weight: 2 },
    { term: "consecint", weight: 2 },
    { term: "virtu", weight: 2 },
    { term: "justific", weight: 1 },
    { term: "permis", weight: 2 },
    { term: "interzis", weight: 2 },
    { term: "vina", weight: 2 },
    { term: "vinovat", weight: 2 },
    { term: "regul", weight: 1 },
    { term: "cinstit", weight: 1 },
  ],
  general: [],
};

export const PHRASE_SIGNALS: Record<Category, PhraseSignal[]> = {
  freedom: [
    { phrase: "liber arbitru", weight: 4 },
    { phrase: "pot alege", weight: 5 },
    { phrase: "suntem determinati", weight: 4 },
    { phrase: "responsabil moral", weight: 3 },
    { phrase: "nu pot alege", weight: 4 },
    { phrase: "nu depinde de mine", weight: 4 },
    { phrase: "aleg cu adevarat", weight: 3 },
    { phrase: "din propria vointa", weight: 3 },
    { phrase: "chiar aleg eu", weight: 5 },
    { phrase: "decizia a fost a mea", weight: 5 },
    { phrase: "decid singur", weight: 5 },
    { phrase: "eu hotarasc", weight: 5 },
    { phrase: "depinde de mine", weight: 5 },
    { phrase: "totul are o cauza", weight: 5 },
    { phrase: "nu se putea altfel", weight: 5 },
  ],
  meaning: [
    { phrase: "sensul vietii", weight: 4 },
    { phrase: "ce rost are", weight: 5 },
    { phrase: "de ce traim", weight: 3 },
    { phrase: "nimic nu are sens", weight: 4 },
    { phrase: "pentru ce traiesc", weight: 5 },
    { phrase: "mai merita", weight: 3 },
    { phrase: "ce conteaza", weight: 3 },
    { phrase: "de ce exist", weight: 5 },
    { phrase: "sa fiu eu insumi", weight: 5 },
    { phrase: "nu vreau sa ma prefac", weight: 5 },
    { phrase: "ma mint singur", weight: 5 },
    { phrase: "nu ma mai regasesc", weight: 5 },
    { phrase: "viata se termina", weight: 5 },
    { phrase: "oricum o sa mor", weight: 5 },
  ],
  ethics: [
    { phrase: "este moral sa", weight: 4 },
    { phrase: "e moral sa", weight: 4 },
    { phrase: "este corect sa", weight: 3 },
    { phrase: "e corect sa", weight: 3 },
    { phrase: "responsabilitate morala", weight: 4 },
    { phrase: "responsabilitatea morala", weight: 4 },
    { phrase: "am voie sa", weight: 5 },
    { phrase: "dupa ce criteriu", weight: 3 },
    { phrase: "este gresit sa", weight: 4 },
    { phrase: "e gresit sa", weight: 4 },
    { phrase: "ar trebui sa", weight: 3 },
    { phrase: "este permis sa", weight: 3 },
    { phrase: "face mai mult bine decat rau", weight: 5 },
    { phrase: "sa ajute cat mai multi", weight: 5 },
    { phrase: "cel mai mult bine posibil", weight: 5 },
    { phrase: "ce fel de om devin", weight: 5 },
    { phrase: "sa fiu un om bun", weight: 5 },
    { phrase: "aceeasi masura pentru toti", weight: 5 },
  ],
  general: [],
};

export const MEANING_CONFLICT_TERMS = [
  "cuvant",
  "propozitie",
  "definitie",
  "semnificatie",
  "semantic",
  "gramatic",
  "text",
  "limbaj",
];

export const FREEDOM_POLITICAL_CONTEXT_TERMS = [
  "stat",
  "constitut",
  "lege",
  "legii",
  "guvern",
  "drept civil",
  "politic",
];
