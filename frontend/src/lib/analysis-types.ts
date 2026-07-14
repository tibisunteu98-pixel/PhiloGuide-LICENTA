export type SourceRef = {
  id: string;
  editorialRole: "foundational" | "alternative" | "complementary";
  title: string;
  author: string;
  why: string;
  originalYear?: string;
  sourceType?:
    | "primary"
    | "academic_introduction"
    | "commentary"
    | "intellectual_history"
    | "applied_ethics";
  descriptionSourceBased?: string;
  contextualDescription?: string;
  editorialDifference?: string;
  sourceUrl?: string;
  coverUrl?: string;
  coverSourceUrl?: string;
  coverAlt?: string;
  coverFallback?: "generic-direction-cover";
  limitations?: string;
  confidence?: "high" | "medium";
};

export type AnalysisResponse = {
  original: string;
  reformulatedQuestion?: string;
  translation: string;
  category: "freedom" | "meaning" | "ethics" | "general";
  categoryReason: string;
  confidence: "low" | "medium" | "high";
  semanticConcepts: string[];
  semanticConflicts: string[];
  directionScores: Array<{
    direction: string;
    label: string;
    parentCategory: "freedom" | "meaning" | "ethics" | "general";
    score: number;
    evidence: string[];
    kind: "philosophicalDirection" | "editorialProblemArea";
  }>;
  semanticPath: string[];
  moralDomain: { score: number; evidence: string[] };
  clarificationCandidates: Array<{
    direction: string;
    label: string;
    parentCategory: "freedom" | "meaning" | "ethics" | "general";
    score: number;
    question: string;
    kind: "philosophicalDirection" | "editorialProblemArea";
  }>;
  confirmedDirection?: string;
  intent: "definitional" | "normative" | "practical" | "reflective";
  intentReason: string;
  ethicsSubtag?: "deontic" | "consequential" | "virtue" | "general";
  sources: SourceRef[];
};
