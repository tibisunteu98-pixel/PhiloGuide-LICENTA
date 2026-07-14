import {
  PhilosophicalDirection,
  DirectionScore,
} from "@/lib/philosophical-directions";

export const CLARIFICATION_MIN_SCORE = 2;
export const CLARIFICATION_MAX_QUESTIONS = 3;

const QUESTIONS: Record<PhilosophicalDirection, string> = {
  existentialism_absurd:
    "Intrebarea ta este despre ce da sens sau directie vietii tale?",
  stoicism:
    "Intrebarea ta este despre cum sa reactionezi la o situatie pe care nu o poti schimba?",
  free_will_determinism: "Vrei sa afli daca ai fi putut alege altfel?",
  deontology:
    "Vrei sa afli daca o actiune ramane obligatorie sau interzisa indiferent de urmari?",
  consequentialism:
    "Vrei sa judeci alegerea dupa urmarile pe care le produce?",
  virtue_ethics:
    "Vrei sa afli ce spune alegerea despre felul de om care esti?",
  skepticism_knowledge:
    "Vrei sa afli daca ai motive suficiente sa crezi ca ceva este adevarat?",
  justice_social_liberty:
    "Intrebarea ta este despre daca o regula sau o institutie ii trateaza corect pe oameni?",
};

export type ClarificationCandidate = {
  direction: PhilosophicalDirection;
  label: string;
  parentCategory: DirectionScore["parentCategory"];
  score: number;
  question: string;
};

export function buildClarificationCandidates(
  scores: DirectionScore[],
): ClarificationCandidate[] {
  return scores
    .filter((item) => item.score >= CLARIFICATION_MIN_SCORE)
    .slice(0, CLARIFICATION_MAX_QUESTIONS)
    .map((item) => ({
      direction: item.direction,
      label: item.label,
      parentCategory: item.parentCategory,
      score: item.score,
      question: QUESTIONS[item.direction],
    }));
}

