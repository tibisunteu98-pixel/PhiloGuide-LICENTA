import { AnalysisResponse } from "@/lib/analysis-types";
import { normalizeRo } from "@/lib/normalize-ro";
import { getSourcesForDirection } from "@/lib/source-retriever";
import { analyzeSemanticMapping } from "@/lib/semantic-mapping";
import { buildClarificationCandidates } from "@/lib/clarification";
import { PhilosophicalDirection } from "@/lib/philosophical-directions";

type Intent = "definitional" | "normative" | "practical" | "reflective";

function detectIntent(normalized: string): { intent: Intent; intentReason: string } {
  const definitionalSignals = [
    "ce este",
    "ce inseamna",
    "definit",
    "cum se defineste",
    "sensul cuvant",
  ];
  const normativeSignals = [
    "este moral sa",
    "e moral sa",
    "este corect sa",
    "e corect sa",
    "ar trebui",
    "am voie sa",
    "e bine sa",
  ];
  const practicalSignals = [
    "ce sa fac",
    "cum sa",
    "nu stiu ce sa",
    "ce pot face",
    "cum procedez",
  ];
  const reflectiveSignals = [
    "de ce",
    "care e sensul",
    "ce rost are",
    "ma intreb",
    "simt ca",
    "daca",
  ];

  const score = {
    definitional: 0,
    normative: 0,
    practical: 0,
    reflective: 0,
  };
  const evidence: Record<Intent, string[]> = {
    definitional: [],
    normative: [],
    practical: [],
    reflective: [],
  };

  for (const s of definitionalSignals) {
    if (normalized.includes(s)) {
      score.definitional += 2;
      evidence.definitional.push(s);
    }
  }
  for (const s of normativeSignals) {
    if (normalized.includes(s)) {
      score.normative += 2;
      evidence.normative.push(s);
    }
  }
  for (const s of practicalSignals) {
    if (normalized.includes(s)) {
      score.practical += 2;
      evidence.practical.push(s);
    }
  }
  for (const s of reflectiveSignals) {
    if (normalized.includes(s)) {
      score.reflective += 1;
      evidence.reflective.push(s);
    }
  }

  const board = [
    { intent: "definitional" as const, value: score.definitional },
    { intent: "normative" as const, value: score.normative },
    { intent: "practical" as const, value: score.practical },
    { intent: "reflective" as const, value: score.reflective },
  ].sort((a, b) => b.value - a.value);

  const best = board[0];
  if (!best || best.value === 0) {
    return {
      intent: "reflective",
      intentReason: "Fallback reflective: lipsa indicatori intent specifici.",
    };
  }

  return {
    intent: best.intent,
    intentReason: `Intent detectat: ${best.intent}. Indicatori: ${evidence[
      best.intent
    ].join(", ")}.`,
  };
}

function detectEthicsSubtag(
  normalized: string,
): "deontic" | "consequential" | "virtue" | "general" {
  const deonticTerms = [
    "dator",
    "oblig",
    "trebu",
    "interzis",
    "permis",
    "permit",
    "regul",
  ];
  const consequentialTerms = ["consecint", "rezultat", "efect", "impact", "util"];
  const virtueTerms = ["virtu", "caracter", "vici", "obisnuint", "excelent"];

  const hasDeontic = deonticTerms.some((t) => normalized.includes(t));
  const hasConsequential = consequentialTerms.some((t) => normalized.includes(t));
  const hasVirtue = virtueTerms.some((t) => normalized.includes(t));

  const scores = [
    { name: "deontic" as const, value: Number(hasDeontic) },
    { name: "consequential" as const, value: Number(hasConsequential) },
    { name: "virtue" as const, value: Number(hasVirtue) },
  ].sort((a, b) => b.value - a.value);

  if (scores[0].value === 0) {
    return "general";
  }

  if (scores[0].value === scores[1].value) {
    return "general";
  }

  return scores[0].name;
}

export async function analyzeThought(
  thought: string,
  confirmedDirection?: PhilosophicalDirection,
): Promise<AnalysisResponse> {
  const normalized = normalizeRo(thought);
  const semanticMapping = analyzeSemanticMapping(normalized);
  const confirmedCandidate = confirmedDirection
    ? semanticMapping.directionScores.find(
        (item) => item.direction === confirmedDirection && item.score >= 2,
      )
    : undefined;
  const recommendedDirection =
    confirmedCandidate?.direction ??
    semanticMapping.directionScores.find((item) => item.score >= 2)?.direction;
  const category = confirmedCandidate?.parentCategory ?? semanticMapping.category;
  const categoryReason = confirmedCandidate
    ? `Directie confirmata de utilizator: ${confirmedCandidate.label}. ${semanticMapping.categoryReason}`
    : semanticMapping.categoryReason;
  const { intent, intentReason } = detectIntent(normalized);
  const ethicsSubtag =
    category === "ethics" ? detectEthicsSubtag(normalized) : undefined;
  const shortThought = thought.length > 140 ? `${thought.slice(0, 140)}...` : thought;

  let translation =
    `Analiza pentru: "${shortThought}". Intrebarea poate fi clarificata prin definirea termenilor-cheie, justificare rationala si criterii de evaluare.`;

  if (category === "freedom") {
    translation =
      `Analiza pentru: "${shortThought}". Tema centrala este tensiunea dintre cauzalitate si responsabilitate: daca actiunile au cauze, in ce sens ramane libertatea personala?`;
  } else if (category === "meaning") {
    translation =
      `Analiza pentru: "${shortThought}". Tema centrala este sensul: il descoperi in lume sau il construiesti prin alegeri, valori si practici?`;
  } else if (category === "ethics") {
    translation =
      `Analiza pentru: "${shortThought}". Tema centrala este normativitatea: dupa ce criterii decidem ce este bine, rau sau justificabil moral?`;
  }

  if (semanticMapping.concepts.includes("practical_purpose")) {
    translation +=
      " Aici, rostul pare sa priveasca utilitatea sau scopul practic, nu doar sensul existential.";
  }
  if (
    semanticMapping.concepts.includes("free_will") &&
    semanticMapping.concepts.includes("personal_responsibility")
  ) {
    translation +=
      " Intrebarea leaga libertatea de alegere de responsabilitatea personala.";
  }
  if (
    semanticMapping.concepts.includes("external_constraint") &&
    semanticMapping.concepts.includes("justice_or_fairness")
  ) {
    translation +=
      " Apare simultan o problema de constrangere si una de dreptate sau echitate.";
  }
  if (semanticMapping.concepts.includes("authenticity")) {
    translation += " Intrebarea priveste autenticitatea: raportul dintre alegerile proprii si felul in care persoana isi traieste viata.";
  }
  if (semanticMapping.concepts.includes("human_finitude")) {
    translation += " Apare problema finitudinii si a modului in care limita vietii influenteaza sensul ei.";
  }
  if (semanticMapping.concepts.includes("consequential_reasoning")) {
    translation += " Evaluarea pune accent pe consecintele actiunii si pe efectele produse asupra celor implicati.";
  }
  if (semanticMapping.concepts.includes("virtue_ethics")) {
    translation += " Intrebarea poate fi analizata si prin caracter, obiceiuri si tipul de persoana pe care il formeaza actiunea.";
  }
  if (semanticMapping.concepts.includes("stoic_control")) {
    translation += " Directia stoica separa ceea ce depinde de persoana de ceea ce poate fi controlat numai prin propria reactie.";
  }
  if (semanticMapping.concepts.includes("epistemic_skepticism")) {
    translation += " Problema centrala este epistemica: ce putem cunoaste si ce justificare avem pentru convingerile noastre.";
  }

  if (intent === "definitional") {
    translation +=
      " Intentul pare definitional, deci prioritatea este clarificarea termenilor si a distinctiilor conceptuale.";
  } else if (intent === "normative") {
    translation +=
      " Intentul pare normativ, deci prioritatea este criteriul de evaluare (reguli, consecinte, virtuti).";
  } else if (intent === "practical") {
    translation +=
      " Intentul pare practic, deci prioritatea este transformarea intrebarii in pasi decizionali concreti.";
  }

  return {
    original: thought,
    category,
    categoryReason,
    confidence: semanticMapping.confidence,
    semanticConcepts: semanticMapping.concepts,
    semanticConflicts: semanticMapping.conflicts,
    directionScores: semanticMapping.directionScores,
    semanticPath: semanticMapping.semanticPath,
    moralDomain: semanticMapping.moralDomain,
    clarificationCandidates: buildClarificationCandidates(
      semanticMapping.directionScores,
      normalized,
    ),
    confirmedDirection: confirmedCandidate?.direction,
    intent,
    intentReason,
    ethicsSubtag,
    translation,
    sources: getSourcesForDirection(recommendedDirection, 3),
  };
}
