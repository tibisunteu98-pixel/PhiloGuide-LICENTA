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
  general_ethics:
    "Vrei sa discutam pur si simplu daca fapta este corecta sau gresita, fara sa alegem inca un anumit criteriu moral?",
};

export type ClarificationCandidate = {
  direction: PhilosophicalDirection;
  label: string;
  parentCategory: DirectionScore["parentCategory"];
  score: number;
  question: string;
  kind: DirectionScore["kind"];
};

export function buildClarificationCandidates(
  scores: DirectionScore[],
  normalized = "",
): ClarificationCandidate[] {
  let eligible = scores
    .filter((item) => item.score >= CLARIFICATION_MIN_SCORE)
    .slice(0, CLARIFICATION_MAX_QUESTIONS);
  const geIndex = eligible.findIndex((item) => item.direction === "general_ethics");
  const mediumSpecificIndex = eligible.findIndex(
    (item) => item.direction !== "general_ethics" && item.parentCategory === "ethics" && item.score >= 3,
  );
  if (geIndex === 0 && mediumSpecificIndex > 0) {
    const [specific] = eligible.splice(mediumSpecificIndex, 1);
    eligible = [specific, ...eligible];
  }
  const pair = new Set(eligible.slice(0, 2).map((item) => item.direction));
  const pairQuestion =
    pair.has("deontology") && pair.has("consequentialism")
      ? "Intrebarea ta este daca regula trebuie respectata chiar si atunci cand incalcarea ei ar produce un rezultat mai bun?"
      : pair.has("consequentialism") && pair.has("virtue_ethics")
        ? "Te intereseaza in primul rand efectul actiunii asupra oamenilor, mai mult decat ce arata ea despre caracterul persoanei?"
        : pair.has("deontology") && pair.has("virtue_ethics")
          ? "Vrei sa afli daca exista o obligatie de respectat, mai degraba decat ce fel de om ai deveni alegand astfel?"
          : pair.has("justice_social_liberty")
            ? "Intrebarea este despre reguli, drepturi sau institutii care se aplica unui grup, nu doar despre relatia dintre doua persoane?"
            : undefined;

  return eligible.map((item, index) => ({
      direction: item.direction,
      label: item.label,
      parentCategory: item.parentCategory,
      score: item.score,
      kind: item.kind,
      question:
        index === 0 && pairQuestion
          ? pairQuestion
          : normalized.includes("razbun") && item.direction === "justice_social_liberty"
            ? "Te intereseaza daca pedeapsa este meritata si proportionala, nu doar daca produce mai mult bine decat rau?"
            : normalized.includes("promis") && item.direction === "deontology"
              ? "Vrei sa verifici daca promisiunea obliga chiar si cand incalcarea ei ar evita efecte rele?"
              : QUESTIONS[item.direction],
    }));
}
