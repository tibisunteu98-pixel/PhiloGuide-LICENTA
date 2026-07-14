// DEVTOOLS: test final de acceptanta pentru directii, clarificari si recomandari.
// Nu este importat de aplicatia publica si nu consuma API-ul cloud.
import assert from "node:assert/strict";
import { analyzeThought } from "../src/lib/analyzer";
import { isFinalAnalysis } from "../src/lib/analysis-finality";
import type { PhilosophicalDirection } from "../src/lib/philosophical-directions";

type DirectionCase = {
  name: string;
  question: string;
  direction: PhilosophicalDirection;
  category: "freedom" | "meaning" | "ethics" | "general";
  books: number;
};

const directionCases: DirectionCase[] = [
  {
    name: "existentialism si absurd",
    question: "Ce rost are sa continui daca nimic nu conteaza?",
    direction: "existentialism_absurd",
    category: "meaning",
    books: 3,
  },
  {
    name: "stoicism",
    question: "Cum raman calm si ma ocup doar de ce tine de mine?",
    direction: "stoicism",
    category: "general",
    books: 3,
  },
  {
    name: "libertate si determinism",
    question: "Simt ca familia si educatia mea ma controleaza si nu aleg cu adevarat.",
    direction: "free_will_determinism",
    category: "freedom",
    books: 3,
  },
  {
    name: "deontologie",
    question: "Trebuie sa tin promisiunea indiferent de rezultat?",
    direction: "deontology",
    category: "ethics",
    books: 3,
  },
  {
    name: "consecintialism",
    question: "Este corect daca ajuta cat mai multi si reduce suferinta?",
    direction: "consequentialism",
    category: "ethics",
    books: 3,
  },
  {
    name: "etica virtutii",
    question: "Ce fel de om devin daca mint mereu?",
    direction: "virtue_ethics",
    category: "ethics",
    books: 3,
  },
  {
    name: "scepticism si cunoastere",
    question: "Cum stiu ca ceea ce cred este adevarat si daca ma insel?",
    direction: "skepticism_knowledge",
    category: "general",
    books: 3,
  },
  {
    name: "dreptate si libertate sociala",
    question: "Este corect ca statul sa distribuie banii in mod egal intre cetateni?",
    direction: "justice_social_liberty",
    category: "ethics",
    books: 3,
  },
  {
    name: "intrebari generale de etica",
    question: "Este gresit sa mint?",
    direction: "general_ethics",
    category: "ethics",
    books: 1,
  },
];

async function assertDirectionCase(test: DirectionCase) {
  const initial = await analyzeThought(test.question);
  const score = initial.directionScores.find((item) => item.direction === test.direction);

  assert(score, `${test.name}: directia lipseste din scoruri.`);
  assert(score.score >= 2, `${test.name}: scorul trebuie sa fie eligibil.`);
  assert(score.evidence.length > 0, `${test.name}: lipsesc dovezile SMS.`);
  assert.equal(initial.category, test.category, `${test.name}: categorie agregata gresita.`);
  assert(initial.semanticPath.includes(test.direction), `${test.name}: directia lipseste din traseul SMS.`);
  assert(initial.translation.trim().length > 0, `${test.name}: traducerea locala este goala.`);
  assert(initial.clarificationCandidates.some((item) => item.direction === test.direction), `${test.name}: directia nu poate fi confirmata.`);

  const confirmed = await analyzeThought(test.question, test.direction);
  assert.equal(confirmed.confirmedDirection, test.direction, `${test.name}: confirmarea Da nu este pastrata.`);
  assert.equal(confirmed.category, test.category, `${test.name}: confirmarea schimba gresit categoria.`);
  assert.equal(confirmed.sources.length, test.books, `${test.name}: cardinalitate gresita a recomandarilor.`);
  assert(confirmed.sources.every((item) => item.id && item.title && item.author && item.sourceUrl), `${test.name}: recomandare incompleta.`);
  assert.equal(new Set(confirmed.sources.map((item) => item.id)).size, test.books, `${test.name}: recomandari duplicate.`);
}

async function assertGeneralFallback() {
  const result = await analyzeThought("Este ok telefonul dupa actualizare?");
  assert.equal(result.category, "general");
  assert.equal(result.clarificationCandidates.length, 0, "Inputul practic nu trebuie fortat spre filosofie.");
  assert.equal(result.directionScores.filter((item) => item.score >= 2).length, 0);
  assert.equal(result.sources.length, 2, "Fallback-ul general trebuie sa ofere Plato si Nagel.");
  assert.deepEqual(result.sources.map((item) => item.id), [
    "general-plato-five-dialogues",
    "general-nagel-what-does-it-all-mean",
  ]);
  assert.equal(isFinalAnalysis({ finalize: false, confirmed: false, clarificationCount: 0 }), true);
}

async function assertClarificationFlows() {
  const mixedQuestion = "Respect regula chiar daca provoaca mai multa suferinta si afecteaza mai multi oameni?";
  const mixed = await analyzeThought(mixedQuestion);
  assert.deepEqual(mixed.clarificationCandidates.slice(0, 2).map((item) => item.direction), ["deontology", "consequentialism"]);
  assert.match(mixed.clarificationCandidates[0].question, /regula.*rezultat mai bun/i);

  const deontologyYes = await analyzeThought(mixedQuestion, "deontology");
  const consequentialismAfterNo = await analyzeThought(mixedQuestion, "consequentialism");
  assert.equal(deontologyYes.confirmedDirection, "deontology");
  assert.equal(consequentialismAfterNo.confirmedDirection, "consequentialism");
  assert.notDeepEqual(deontologyYes.sources.map((item) => item.id), consequentialismAfterNo.sources.map((item) => item.id), "Nu -> Da trebuie sa schimbe recomandarile.");

  const moralQuestion = "Este ok sa ranesc persoane care m-au ranit?";
  const moral = await analyzeThought(moralQuestion);
  assert.deepEqual(moral.clarificationCandidates.map((item) => item.direction), ["consequentialism", "general_ethics", "virtue_ethics"]);
  for (const candidate of moral.clarificationCandidates) {
    const direction = candidate.direction as PhilosophicalDirection;
    const confirmed = await analyzeThought(moralQuestion, direction);
    assert.equal(confirmed.confirmedDirection, candidate.direction, `Ramura Da a esuat pentru ${candidate.direction}.`);
    assert.equal(confirmed.sources.length, candidate.direction === "general_ethics" ? 1 : 3);
  }

  assert.equal(isFinalAnalysis({ finalize: false, confirmed: false, clarificationCount: moral.clarificationCandidates.length }), false, "Rezultatul initial cu clarificari nu este final.");
  assert.equal(isFinalAnalysis({ finalize: false, confirmed: true, clarificationCount: moral.clarificationCandidates.length }), true, "Da trebuie sa finalizeze.");
  assert.equal(isFinalAnalysis({ finalize: true, confirmed: false, clarificationCount: moral.clarificationCandidates.length }), true, "Toate raspunsurile Nu trebuie sa finalizeze.");

  const invalidConfirmation = await analyzeThought("Este ok telefonul dupa actualizare?", "deontology");
  assert.equal(invalidConfirmation.confirmedDirection, undefined, "O directie fara scor eligibil nu poate fi fortata.");
}

async function main() {
  for (const test of directionCases) {
    await assertDirectionCase(test);
    console.log(`PASS directie: ${test.name}`);
  }
  await assertGeneralFallback();
  console.log("PASS fallback general");
  await assertClarificationFlows();
  console.log("PASS clarificari: Da, Nu -> Da, toate Nu si confirmare invalida");
  console.log("DEVTOOLS: release journey PASS (9 directii, general, recomandari si toate ramurile de clarificare). ");
}

main().catch((error) => {
  console.error("DEVTOOLS: release journey FAIL", error);
  process.exitCode = 1;
});
