import { Category } from "@/lib/source-retriever";

export type PhilosophicalDirection =
  | "existentialism_absurd"
  | "stoicism"
  | "free_will_determinism"
  | "deontology"
  | "consequentialism"
  | "virtue_ethics"
  | "skepticism_knowledge"
  | "justice_social_liberty"
  | "general_ethics";

export type DirectionKind = "philosophicalDirection" | "editorialProblemArea";

export type DirectionScore = {
  direction: PhilosophicalDirection;
  label: string;
  parentCategory: Category;
  score: number;
  evidence: string[];
  kind: DirectionKind;
};

export type MoralDomainScore = {
  score: number;
  evidence: string[];
};

type DirectionRule = {
  label: string;
  parentCategory: Category;
  terms: Array<[string, number]>;
  phrases: Array<[string, number]>;
  contexts?: Array<{ triggers: string[]; context: string[]; effect: number; reason: string }>;
  kind?: DirectionKind;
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
    phrases: [["am voie sa", 1], ["ar trebui sa", 1], ["este permis sa", 1], ["respect regula", 5]],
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
    terms: [["echit", 3], ["egal", 2], ["nedrept", 3], ["distribut", 3], ["drepturi", 2], ["cetaten", 3]],
    phrases: [["corect pentru toti", 5], ["aceeasi masura pentru toti", 5], ["primeasca mai mult", 5], ["primeasca fiecare", 5]],
    contexts: [{ triggers: ["drept", "egal", "nedrept", "echit"], context: ["stat", "lege", "egalitate", "drepturi", "distributie"], effect: 4, reason: "dreptate social-politica" }],
  },
  general_ethics: {
    label: "Intrebari generale de etica",
    parentCategory: "ethics",
    kind: "editorialProblemArea",
    terms: [],
    phrases: [],
  },
};

const MORAL_MARKERS = [
  "este ok sa",
  "e ok sa",
  "este in regula sa",
  "e in regula sa",
  "este acceptabil sa",
  "e acceptabil sa",
  "este gresit sa",
  "e gresit sa",
  "este gresit",
  "e gresit",
  "este corect sa",
  "e corect sa",
  "este bine sa",
  "e bine sa",
  "este rau sa",
  "e rau sa",
  "este moral sa",
  "e moral sa",
  "ar trebui sa",
  "am voie sa",
  "merita sa sufere",
  "ar fi gresit",
];

const NON_MORAL_CONTEXTS = [
  "telefonul e ok",
  "telefonul este ok",
  "documentul e in regula",
  "documentul este in regula",
  "merita sa cumpar",
  "merita cumparat",
  "merita vazut",
  "ajuta la instalare",
  "ajuta practic",
  "afecteaza rezultatul",
  "afecteaza fisierul",
  "programul minte",
  "produsul promite rezultate",
  "fur startul",
];

function hasAny(text: string, values: string[]) {
  return values.some((value) => text.includes(value));
}

function hasStem(text: string, stem: string) {
  return new RegExp(`(?:^|\\s|[.,!?;:])${stem}`, "i").test(text);
}

export function scoreMoralDomain(normalized: string): MoralDomainScore {
  const evidence: string[] = [];
  if (hasAny(normalized, NON_MORAL_CONTEXTS)) {
    return { score: 0, evidence: ["contrapondere:context practic/non-moral(-5)"] };
  }

  let score = 0;
  const marker = MORAL_MARKERS.find((item) => normalized.includes(item));
  if (marker) {
    score = 4;
    evidence.push(`cadru-moral:${marker}(4)`);
  }

  const moralActs = [
    "mint",
    "minciun",
    "ranesc",
    "ranit",
    "lovesc",
    "lovi",
    "umilesc",
    "razbun",
    "promis",
    "promisi",
    "fur",
    "furat",
    "fara voie",
    "ajut",
    "nepasator",
    "fac rau",
    "putin rau",
    "sufer",
    "pedeaps",
    "victim",
    "spun adevarul",
    "ascund adevarul",
  ];
  const act = moralActs.find((item) => hasStem(normalized, item));
  if (act) {
    score = marker ? 5 : Math.max(score, 4);
    evidence.push(`act-moral:${act}(4)`);
  }

  return { score, evidence };
}

type EthicalAdjustment = {
  direction: "deontology" | "consequentialism" | "virtue_ethics" | "justice_social_liberty";
  effect: number;
  reason: string;
};

function ethicalAdjustments(normalized: string, moralDomain: MoralDomainScore): EthicalAdjustment[] {
  if (moralDomain.score === 0) return [];
  const result: EthicalAdjustment[] = [];
  const add = (direction: EthicalAdjustment["direction"], effect: number, reason: string) =>
    result.push({ direction, effect, reason });

  const lie = hasAny(normalized, ["ascund adevarul", "spun adevarul"]) || hasStem(normalized, "mint") || hasStem(normalized, "minciun");
  const harm = hasAny(normalized, ["ranesc", "ranit", "lovesc", "lovi", "umilesc", "fac rau", "putin rau"]);
  const revenge = hasAny(normalized, [
    "razbun",
    "aceeasi moneda",
    "si el mi a facut",
    "si el mi-a facut",
    "m au ranit",
    "m-au ranit",
    "mi a facut",
    "mi-a facut",
  ]);
  const promise = hasAny(normalized, ["am promis", "promisi", "mi am dat cuvantul", "mi-am dat cuvantul", "incalc cuvantul", "om de cuvant"]);
  const theft = hasAny(normalized, ["fur", "furat", "fara voie"]);
  const help = hasAny(normalized, ["ajut", "las balta", "nu mi pasa", "nu-mi pasa", "intervin", "nepasator"]);
  const noVictim = hasAny(normalized, ["nu afectez pe nimeni", "nu afecteaza pe nimeni", "nu fac rau nimanui", "fara victime", "nicio victima"]);
  const consequences = hasAny(normalized, ["consecint", "rezultat", "suferint", "victim", "salvez", "salveaza", "protej", "evit", "afect", "nu observa", "flamanz", "cei mai multi", "cat mai multi", "face rau", "ii face rau", "rau mai mare", "pericol"]);
  const character = hasAny(normalized, ["caracter", "ce fel de om", "persoana rea", "om bun", "om de cuvant", "mincinos", "integritate", "onest", "curaj", "generoz", "compasi", "nepasator"]);
  const institution = hasAny(normalized, ["stat", "lege", "drepturi", "cetaten", "institut", "politic", "boga", "sarac", "resurse", "distribut", "pedeaps", "proportional"]);
  const duty =
    hasAny(normalized, ["dator", "oblig", "trebuie", "ar trebui", "interzis", "indiferent de rezultat", "indiferent de motiv"]) ||
    (normalized.includes("regul") && !hasAny(normalized, ["in regula", "în regula"]));

  if (lie) add("deontology", 3, "minciuna/onestitate");
  if (lie && character) add("virtue_ethics", 5, "minciuna si caracter");
  if (lie && consequences) add("consequentialism", 5, "minciuna si efecte");
  if (lie && noVictim) {
    add("consequentialism", 5, "argumentul absentei victimei");
    add("deontology", 2, "conflict obligatie-consecinte");
  }
  if (noVictim && !lie) add("consequentialism", 5, "argumentul absentei victimei");
  if (harm) add("consequentialism", consequences ? 5 : 3, "vatamare si efecte");
  if (revenge) {
    add("virtue_ethics", 3, "razbunare si caracter");
    if (!harm) add("consequentialism", 3, "razbunare si efecte");
  }
  if (promise) {
    add("deontology", 5, "promisiunea ca obligatie");
    if (consequences) add("consequentialism", 4, "promisiune si efecte");
    if (character) add("virtue_ethics", 4, "loialitate si caracter");
  }
  if (theft) {
    add("deontology", 4, "furt si interdictie");
    if (consequences) add("consequentialism", 4, "furt si prejudiciu");
    if (institution || hasAny(normalized, ["propriet", "inegal", "mancare", "flamanz"])) add("justice_social_liberty", 5, "furt, proprietate sau distributie");
  }
  if (help) {
    if (consequences) add("consequentialism", 5, "ajutor si efecte");
    if (character) add("virtue_ethics", 5, "ajutor si caracter");
    if (duty) add("deontology", 4, "obligatia de a ajuta");
    if (institution) add("justice_social_liberty", 5, "ajutor social si distributie");
  }
  if (duty && consequences) {
    add("deontology", 4, "regula sau obligatie");
    add("consequentialism", 4, "efectele regulii");
  }
  if (duty && !consequences) add("deontology", 2, "obligatie independenta de consecinte");
  if (institution && hasAny(normalized, ["corect", "drept", "egal", "oblig", "primeasca", "ajute"])) {
    add("justice_social_liberty", 5, "institutii, drepturi sau distributie");
  }
  if (institution && normalized.includes("pedeaps")) {
    add("justice_social_liberty", 5, "pedeapsa, merit si proportionalitate");
  }
  if (hasAny(normalized, ["toti", "fiecare"]) && hasAny(normalized, ["primeasca", "la fel", "egal"])) {
    add("justice_social_liberty", 6, "distributie intre membrii unui grup");
  }

  // Un act moral generic trebuie clarificat intre teorii, nu abandonat.
  if ((lie || harm || revenge || promise || theft || help) && result.length === 0) {
    add("deontology", 2, "candidat moral generic");
    add("consequentialism", 2, "candidat moral generic");
    add("virtue_ethics", 2, "candidat moral generic");
  }

  return result;
}

export function scorePhilosophicalDirections(normalized: string): DirectionScore[] {
  const moralDomain = scoreMoralDomain(normalized);
  const scores = (Object.entries(RULES) as Array<[PhilosophicalDirection, DirectionRule]>).map(([direction, rule]) => {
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
    return {
      direction,
      label: rule.label,
      parentCategory: rule.parentCategory,
      score,
      evidence,
      kind: rule.kind ?? "philosophicalDirection",
    };
  });

  for (const adjustment of ethicalAdjustments(normalized, moralDomain)) {
    const target = scores.find((item) => item.direction === adjustment.direction);
    if (!target) continue;
    target.score += adjustment.effect;
    target.evidence.push(`moral:${adjustment.reason}(${adjustment.effect})`);
  }

  const specificEthics = scores.filter(
    (item) =>
      item.direction === "deontology" ||
      item.direction === "consequentialism" ||
      item.direction === "virtue_ethics" ||
      item.direction === "justice_social_liberty",
  );
  const strongestSpecific = Math.max(0, ...specificEthics.map((item) => item.score));
  const generalEthics = scores.find((item) => item.direction === "general_ethics");
  if (generalEthics && moralDomain.score >= 4 && strongestSpecific < 5) {
    generalEthics.score = moralDomain.score;
    generalEthics.evidence.push(...moralDomain.evidence, "fallback:moral fara criteriu teoretic distinctiv");
  }

  return scores.sort((a, b) => b.score - a.score);
}
