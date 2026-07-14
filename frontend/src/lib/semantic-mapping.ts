import { Category } from "@/lib/source-retriever";
import {
  FREEDOM_POLITICAL_CONTEXT_TERMS,
  KEYWORD_SIGNALS,
  MEANING_CONFLICT_TERMS,
  PHRASE_SIGNALS,
} from "@/lib/keyword-bank";
import { DirectionScore, MoralDomainScore, scoreMoralDomain, scorePhilosophicalDirections } from "@/lib/philosophical-directions";

export type SemanticConcept =
  | "free_will"
  | "personal_responsibility"
  | "external_constraint"
  | "existential_meaning"
  | "practical_purpose"
  | "semantic_meaning"
  | "moral_judgment"
  | "moral_permission"
  | "justice_or_fairness"
  | "authenticity"
  | "human_finitude"
  | "stoic_control"
  | "consequential_reasoning"
  | "virtue_ethics"
  | "epistemic_skepticism"
  | "social_justice";

export type SemanticMappingResult = {
  category: Category;
  categoryReason: string;
  confidence: "low" | "medium" | "high";
  concepts: SemanticConcept[];
  conflicts: string[];
  directionScores: DirectionScore[];
  semanticPath: string[];
  moralDomain: MoralDomainScore;
};

type ColloquialSignal = {
  category: Category;
  concept: SemanticConcept;
  terms?: string[];
  phrases?: string[];
  weight: number;
  reason: string;
};

type ContextRule = {
  category: Category;
  trigger: string;
  contextTerms: string[];
  effect: number;
  cumulative?: boolean;
  effectLimit?: number;
  matchMode?: "whole" | "stem";
  concept?: SemanticConcept;
  conflict?: string;
  reason: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function includesWholeTerm(text: string, term: string): boolean {
  if (term.includes(" ")) {
    return text.includes(term);
  }
  const pattern = new RegExp(`\\b${escapeRegex(term)}\\b`, "i");
  return pattern.test(text);
}

const COLLOQUIAL_SIGNALS: ColloquialSignal[] = [
  {
    category: "freedom",
    concept: "free_will",
    phrases: ["puteam face altfel", "nu am avut de ales", "am ales eu"],
    weight: 4,
    reason: "limbaj colocvial despre alegere si posibilitatea de a actiona altfel",
  },
  {
    category: "freedom",
    concept: "external_constraint",
    terms: ["control", "controleaza", "fortat", "obligat", "impins"],
    phrases: ["ma controleaza", "sunt fortat", "m-a obligat"],
    weight: 3,
    reason: "limbaj colocvial despre constrangere sau lipsa autonomiei",
  },
  {
    category: "ethics",
    concept: "personal_responsibility",
    terms: ["vina", "vinovat"],
    phrases: ["e vina mea", "sunt vinovat", "mai e vina mea"],
    weight: 4,
    reason: "limbaj colocvial despre responsabilitate personala",
  },
  {
    category: "meaning",
    concept: "existential_meaning",
    phrases: ["ce rost are", "la ce bun", "nimic nu conteaza", "pentru ce traiesc"],
    weight: 4,
    reason: "limbaj colocvial despre sens existential",
  },
  {
    category: "meaning",
    concept: "practical_purpose",
    phrases: ["are rost sa", "merita sa", "ce castig daca"],
    weight: 2,
    reason: "limbaj colocvial despre scop practic, nu neaparat existential",
  },
  {
    category: "ethics",
    concept: "moral_judgment",
    phrases: ["e bine sa", "e rau sa", "este corect sa", "nu e corect"],
    weight: 4,
    reason: "limbaj colocvial despre evaluare morala",
  },
  {
    category: "ethics",
    concept: "moral_permission",
    phrases: ["am voie sa", "ar trebui sa", "este permis sa"],
    weight: 4,
    reason: "limbaj colocvial despre permisiune, datorie sau regula",
  },
  {
    category: "ethics",
    concept: "justice_or_fairness",
    terms: ["nedrept", "corect", "incorect"],
    phrases: ["nu e drept", "nu este drept", "mi se pare nedrept"],
    weight: 3,
    reason: "limbaj colocvial despre dreptate sau echitate",
  },
  {
    category: "meaning",
    concept: "authenticity",
    phrases: ["sa fiu eu insumi", "nu vreau sa ma prefac", "ma mint singur", "nu traiesc viata mea", "asteapta ceilalti"],
    weight: 5,
    reason: "limbaj colocvial despre autenticitate si autoamagire",
  },
  {
    category: "meaning",
    concept: "human_finitude",
    phrases: ["viata se termina", "nu avem timp infinit", "oricum o sa mor"],
    weight: 5,
    reason: "limbaj colocvial despre finitudine si conditia umana",
  },
  {
    category: "ethics",
    concept: "consequential_reasoning",
    phrases: ["face mai mult bine decat rau", "sa ajute cat mai multi", "ajuta cat mai multi", "cel mai mult bine posibil", "reduce suferinta"],
    weight: 5,
    reason: "evaluare morala prin rezultate si efecte",
  },
  {
    category: "ethics",
    concept: "virtue_ethics",
    phrases: ["ce fel de om devin", "sa fiu un om bun", "ce spune asta despre caracterul meu"],
    weight: 5,
    reason: "evaluare morala prin caracter si formarea persoanei",
  },
  {
    category: "general",
    concept: "stoic_control",
    phrases: ["ce tine de mine", "cum imi controlez reactia", "cum raman calm", "de ce ma consum"],
    weight: 5,
    reason: "distinctie stoica intre control, reactie si acceptare",
  },
  {
    category: "general",
    concept: "epistemic_skepticism",
    phrases: ["cum stiu ca", "pot sa stiu", "nu stiu ce sa cred", "pe ce ma bazez", "daca ma insel"],
    weight: 5,
    reason: "limbaj colocvial despre cunoastere, indoiala si justificare",
  },
];

const CONTEXT_RULES: ContextRule[] = [
  {
    category: "meaning",
    trigger: "merita",
    contextTerms: ["cumpar", "cumparat", "vazut", "citesc", "produs"],
    effect: -5,
    conflict: "merita practic vs sens filosofic",
    reason: "merita exprima o recomandare practica, nu sens existential",
  },
  {
    category: "meaning",
    trigger: "sens",
    contextTerms: ["viata", "existenta", "rost", "absurd", "traiesc"],
    effect: 2,
    concept: "existential_meaning",
    reason: "sens apare in context existential",
  },
  {
    category: "meaning",
    trigger: "sens",
    contextTerms: ["cuvant", "propozitie", "definitie", "semantic", "limbaj"],
    effect: -3,
    concept: "semantic_meaning",
    conflict: "sens semantic vs sens existential",
    reason: "sens apare in context lingvistic/semantic, nu existential",
  },
  {
    category: "ethics",
    trigger: "bine",
    contextTerms: ["moral", "rau", "corect", "dator", "voie"],
    effect: 2,
    concept: "moral_judgment",
    reason: "bine apare ca evaluare morala",
  },
  {
    category: "ethics",
    trigger: "bine",
    contextTerms: ["ma simt", "sunt", "sanatate", "ok"],
    effect: -3,
    conflict: "bine ca stare personala vs bine moral",
    reason: "bine apare ca stare personala, nu ca evaluare morala",
  },
  {
    category: "freedom",
    trigger: "liber",
    contextTerms: ["aleg", "alegere", "decizie", "vina", "control"],
    effect: 2,
    concept: "free_will",
    reason: "liber apare in context de alegere personala",
  },
  {
    category: "freedom",
    trigger: "liber",
    contextTerms: FREEDOM_POLITICAL_CONTEXT_TERMS,
    effect: -2,
    cumulative: true,
    effectLimit: -4,
    matchMode: "stem",
    conflict: "libertate politico-juridica vs liber arbitru",
    reason: "libertate apare in context politico-juridic",
  },
  {
    category: "ethics",
    trigger: "drept",
    contextTerms: ["civil", "lege", "constitutie", "juridic"],
    effect: -2,
    conflict: "drept juridic vs dreptate morala",
    reason: "drept apare in context juridic, nu automat moral",
  },
  {
    category: "ethics",
    trigger: "bine",
    contextTerms: ["rezultat", "consecinta", "suferinta", "pentru toti", "mai multi"],
    effect: 4,
    concept: "consequential_reasoning",
    reason: "bine apare evaluat prin rezultate si consecinte",
  },
  {
    category: "ethics",
    trigger: "caracter",
    contextTerms: ["devin", "virtute", "obicei", "curaj", "onest"],
    effect: 4,
    concept: "virtue_ethics",
    reason: "caracterul apare in contextul formarii virtutilor",
  },
  {
    category: "general",
    trigger: "control",
    contextTerms: ["reactie", "calm", "ma consum", "accept"],
    effect: 0,
    concept: "stoic_control",
    reason: "controlul apare ca problema stoica a reactiei personale",
  },
  {
    category: "general",
    trigger: "adevar",
    contextTerms: ["ma insel", "pot sti", "cum stiu", "dovada", "pe ce ma bazez"],
    effect: 0,
    concept: "epistemic_skepticism",
    reason: "adevarul apare ca problema de cunoastere si justificare",
  },
];

function confidenceFromScores(bestScore: number, gap: number): "low" | "medium" | "high" {
  if (bestScore >= 7 && gap >= 3) return "high";
  if (bestScore >= 4 && gap >= 2) return "medium";
  return "low";
}

export function analyzeSemanticMapping(normalized: string): SemanticMappingResult {
  const moralDomain = scoreMoralDomain(normalized);
  const directionScores = scorePhilosophicalDirections(normalized);
  const scoreMap: Record<Category, number> = {
    freedom: 0,
    meaning: 0,
    ethics: 0,
    general: 0,
  };
  const evidenceMap: Record<Category, string[]> = {
    freedom: [],
    meaning: [],
    ethics: [],
    general: [],
  };
  const concepts = new Set<SemanticConcept>();
  const conflicts: string[] = [];

  (["freedom", "meaning", "ethics"] as Category[]).forEach((category) => {
    for (const signal of KEYWORD_SIGNALS[category]) {
      if (normalized.includes(signal.term)) {
        scoreMap[category] += signal.weight;
        evidenceMap[category].push(`kw:${signal.term}(+${signal.weight})`);
      }
    }
    for (const phrase of PHRASE_SIGNALS[category]) {
      if (normalized.includes(phrase.phrase)) {
        scoreMap[category] += phrase.weight;
        evidenceMap[category].push(`ph:${phrase.phrase}(+${phrase.weight})`);
      }
    }
  });

  for (const signal of COLLOQUIAL_SIGNALS) {
    const termHits = signal.terms?.filter((term) => includesWholeTerm(normalized, term)) ?? [];
    const phraseHits =
      signal.phrases?.filter((phrase) => normalized.includes(phrase)) ?? [];
    if (termHits.length || phraseHits.length) {
      scoreMap[signal.category] += signal.weight;
      concepts.add(signal.concept);
      evidenceMap[signal.category].push(
        `user:${[...termHits, ...phraseHits].join("|")}(+${signal.weight}) - ${signal.reason}`,
      );
    }
  }

  for (const rule of CONTEXT_RULES) {
    if (!normalized.includes(rule.trigger)) continue;
    const hits = rule.contextTerms.filter((term) =>
      rule.matchMode === "stem"
        ? normalized.includes(term)
        : includesWholeTerm(normalized, term),
    );
    if (!hits.length) continue;
    const rawEffect = rule.cumulative ? rule.effect * hits.length : rule.effect;
    const appliedEffect =
      rule.effectLimit === undefined
        ? rawEffect
        : Math.max(rawEffect, rule.effectLimit);
    scoreMap[rule.category] += appliedEffect;
    if (rule.concept) concepts.add(rule.concept);
    if (rule.conflict) conflicts.push(rule.conflict);
    evidenceMap[rule.category].push(
      `ctx:${rule.trigger}+[${hits.join(", ")}](${appliedEffect >= 0 ? "+" : ""}${appliedEffect}) - ${rule.reason}`,
    );
  }

  // Keep the old high-risk "sens" conflict as a safety net.
  const hasMeaningCore = normalized.includes("sens");
  const meaningConflicts = MEANING_CONFLICT_TERMS.filter((term) =>
    normalized.includes(term),
  );
  if (hasMeaningCore && meaningConflicts.length > 0) {
    scoreMap.meaning -= 1;
    conflicts.push("sens semantic vs sens existential");
    evidenceMap.meaning.push(
      `ctx-safety(-1): sens in registru semantic [${meaningConflicts.join(", ")}]`,
    );
  }

  // Nivelul principal este agregat din directiile filosofice, fara dublarea
  // mecanica a acelorasi semnale. Scorarea veche ramane plasa de siguranta.
  const directionAggregate: Record<Category, number> = {
    freedom: 0,
    meaning: 0,
    ethics: 0,
    general: 0,
  };
  for (const direction of directionScores) {
    if (direction.score >= 2) {
      directionAggregate[direction.parentCategory] += direction.score;
    }
  }
  for (const category of ["freedom", "meaning", "ethics"] as Category[]) {
    if (directionAggregate[category] > scoreMap[category]) {
      scoreMap[category] = directionAggregate[category];
      evidenceMap[category].push(`directii-agregate(+${directionAggregate[category]})`);
    }
  }

  const scoreBoard: Array<{ category: Category; score: number; evidence: string[] }> = [
    { category: "freedom", score: scoreMap.freedom, evidence: evidenceMap.freedom },
    { category: "meaning", score: scoreMap.meaning, evidence: evidenceMap.meaning },
    { category: "ethics", score: scoreMap.ethics, evidence: evidenceMap.ethics },
  ];
  scoreBoard.sort((a, b) => b.score - a.score);

  const best = scoreBoard[0];
  const second = scoreBoard[1];
  const gap = best && second ? best.score - second.score : 0;

  if (!best || best.score < 2) {
    const activeDirections = directionScores.filter((item) => item.score >= 2);
    return {
      category: "general",
      categoryReason: "SMS: nu au fost detectati suficienti indicatori tematici clari.",
      confidence: "low",
      concepts: [...concepts],
      conflicts: [...new Set(conflicts)],
      directionScores,
      semanticPath: activeDirections.length ? ["general", ...activeDirections.map((item) => item.direction)] : ["general"],
      moralDomain,
    };
  }

  // Intrebarile filosofice mixte pastreaza o directie principala atunci cand
  // exista dovezi puternice. General ramane fallback doar pentru semnale slabe.
  if (second && gap <= 1 && best.score < 4) {
    return {
      category: "general",
      categoryReason: `SMS: scoruri slabe si apropiate -> libertate: ${scoreMap.freedom}, sens: ${scoreMap.meaning}, etica: ${scoreMap.ethics}. Dovezi insuficiente pentru o directie filosofica dominanta.`,
      confidence: "low",
      concepts: [...concepts],
      conflicts: [...new Set(conflicts)],
      directionScores,
      semanticPath: ["general", ...directionScores.filter((item) => item.score >= 2).map((item) => item.direction)],
      moralDomain,
    };
  }

  return {
    category: best.category,
    categoryReason: `SMS: scoruri detectate -> libertate: ${scoreMap.freedom}, sens: ${scoreMap.meaning}, etica: ${scoreMap.ethics}. Directie principala: ${best.category}${gap <= 1 ? " (departajare intre teme apropiate)" : ""}. Indicatori dominanti: ${best.evidence.join(", ")}.`,
    confidence: confidenceFromScores(best.score, gap),
    concepts: [...concepts],
    conflicts: [...new Set(conflicts)],
    directionScores,
    semanticPath: [best.category, ...directionScores.filter((item) => item.score >= 2).map((item) => item.direction)],
    moralDomain,
  };
}
