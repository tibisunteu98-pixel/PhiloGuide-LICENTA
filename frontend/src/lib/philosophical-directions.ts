import { Category } from "@/lib/source-retriever";

export type PhilosophicalDirection =
  | "existentialism_absurd"
  | "stoicism"
  | "free_will_determinism"
  | "deontology"
  | "consequentialism"
  | "virtue_ethics"
  | "skepticism_knowledge"
  | "justice_social_liberty";

export type DirectionScore = {
  direction: PhilosophicalDirection;
  label: string;
  parentCategory: Category;
  score: number;
  evidence: string[];
};

type DirectionRule = {
  label: string;
  parentCategory: Category;
  terms: Array<[string, number]>;
  phrases: Array<[string, number]>;
  contexts?: Array<{ triggers: string[]; context: string[]; effect: number; reason: string }>;
};

const RULES: Record<PhilosophicalDirection, DirectionRule> = {
  existentialism_absurd: {
    label: "Existentialism si absurd",
    parentCategory: "meaning",
    terms: [["sens", 1], ["rost", 3], ["exist", 3], ["absurd", 2], ["nihil", 2], ["moarte", 2], ["autentic", 3], ["alienare", 2]],
    phrases: [["ce rost are", 5], ["nimic nu conteaza", 5], ["pentru ce traiesc", 5], ["de ce exist", 5], ["viata se termina", 5], ["sa fiu eu insumi", 5], ["asteapta ceilalti", 5]],
    contexts: [
      { triggers: ["sens", "rost"], context: ["viata", "existenta", "moarte", "traiesc"], effect: 4, reason: "sens existential" },
      { triggers: ["sens"], context: ["cuvant", "propozitie", "definitie", "limbaj"], effect: -5, reason: "sens lingvistic" },
      { triggers: ["rost"], context: ["piesa", "mecanism", "functie", "obiect"], effect: -5, reason: "functie practica" },
    ],
  },
  stoicism: {
    label: "Stoicism",
    parentCategory: "general",
    terms: [["stoic", 4], ["accept", 2], ["react", 2], ["calm", 2], ["destin", 2]],
    phrases: [["ce tine de mine", 5], ["cum raman calm", 5], ["nu pot schimba", 5], ["cum imi controlez reactia", 5], ["de ce ma consum", 5]],
    contexts: [{ triggers: ["control"], context: ["reactie", "calm", "accept", "ma consum"], effect: 4, reason: "controlul reactiei" }],
  },
  free_will_determinism: {
    label: "Libertate si determinism",
    parentCategory: "freedom",
    terms: [["determin", 3], ["cauza", 3], ["voin", 2], ["autonom", 3], ["constrang", 3], ["fortat", 3], ["aleg", 1]],
    phrases: [["liber arbitru", 4], ["puteam face altfel", 5], ["chiar aleg eu", 5], ["nu am avut de ales", 5], ["depinde de mine", 5], ["nu se putea altfel", 5], ["decizia a fost a mea", 5]],
    contexts: [{ triggers: ["aleg", "decizie"], context: ["educatie", "familie", "influent", "cauza", "control"], effect: 4, reason: "alegere sub influenta" }],
  },
  deontology: {
    label: "Deontologie",
    parentCategory: "ethics",
    terms: [["dator", 3], ["oblig", 3], ["permis", 3], ["interzis", 3], ["regul", 1], ["promisi", 3]],
    phrases: [["am voie sa", 5], ["ar trebui sa", 5], ["este permis sa", 5], ["respect regula", 5]],
    contexts: [{ triggers: ["regul", "trebuie", "oblig"], context: ["moral", "permis", "interzis", "promisiune", "datorie"], effect: 4, reason: "regula morala" }],
  },
  consequentialism: {
    label: "Consecintialism",
    parentCategory: "ethics",
    terms: [["consecint", 3], ["rezultat", 2], ["efect", 2], ["impact", 2], ["suferint", 2]],
    phrases: [["mai mult bine decat rau", 5], ["ajuta cat mai multi", 5], ["reduce suferinta", 5], ["salveaza mai multe vieti", 5]],
    contexts: [{ triggers: ["bine", "rau", "justific"], context: ["rezultat", "consecinta", "suferinta", "vieti", "pentru toti"], effect: 4, reason: "evaluare prin consecinte" }],
  },
  virtue_ethics: {
    label: "Etica virtutii",
    parentCategory: "ethics",
    terms: [["virtu", 3], ["caracter", 1], ["curaj", 3], ["onest", 3], ["vici", 3]],
    phrases: [["ce fel de om devin", 5], ["sa fiu un om bun", 5], ["pot fi un om bun", 5], ["viata buna", 4]],
    contexts: [{ triggers: ["caracter", "om bun"], context: ["devin", "obicei", "curaj", "onest", "lucruri rele"], effect: 4, reason: "formarea caracterului" }],
  },
  skepticism_knowledge: {
    label: "Scepticism si cunoastere",
    parentCategory: "general",
    terms: [["dovada", 3], ["cunoast", 3], ["indoial", 3], ["adevar", 1], ["cert", 2]],
    phrases: [["cum stiu ca", 5], ["de unde stiu", 5], ["daca ma insel", 5], ["ce dovada avem", 5], ["pe ce ma bazez", 5], ["nu stiu ce sa cred", 5]],
  },
  justice_social_liberty: {
    label: "Dreptate si libertate sociala",
    parentCategory: "ethics",
    terms: [["echit", 3], ["egal", 2], ["nedrept", 3], ["distribut", 3], ["drepturi", 2]],
    phrases: [["corect pentru toti", 5], ["aceeasi masura pentru toti", 5], ["primeasca mai mult", 5], ["primeasca fiecare", 5]],
    contexts: [{ triggers: ["drept", "egal", "nedrept", "echit"], context: ["stat", "lege", "egalitate", "drepturi", "distributie"], effect: 4, reason: "dreptate social-politica" }],
  },
};

export function scorePhilosophicalDirections(normalized: string): DirectionScore[] {
  return (Object.entries(RULES) as Array<[PhilosophicalDirection, DirectionRule]>).map(([direction, rule]) => {
    let score = 0;
    const evidence: string[] = [];
    for (const [term, weight] of rule.terms) {
      if (normalized.includes(term)) { score += weight; evidence.push(`term:${term}(${weight})`); }
    }
    for (const [phrase, weight] of rule.phrases) {
      if (normalized.includes(phrase)) { score += weight; evidence.push(`expresie:${phrase}(${weight})`); }
    }
    for (const contextRule of rule.contexts ?? []) {
      const trigger = contextRule.triggers.find((item) => normalized.includes(item));
      const context = contextRule.context.find((item) => normalized.includes(item));
      if (trigger && context) {
        score += contextRule.effect;
        evidence.push(`context:${trigger}+${context}(${contextRule.effect}) ${contextRule.reason}`);
      }
    }
    return { direction, label: rule.label, parentCategory: rule.parentCategory, score, evidence };
  }).sort((a, b) => b.score - a.score);
}
