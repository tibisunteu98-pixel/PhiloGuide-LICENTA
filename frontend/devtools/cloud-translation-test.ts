// DEVTOOLS: verifica fara consum API contractul atomic al traducerii cloud M2.
import { AnalysisResponse, SourceRef } from "../src/lib/analysis-types";
import { enhanceTranslation } from "../src/lib/cloud-translation";

const sources: SourceRef[] = [
  {
    id: "book-foundational",
    editorialRole: "foundational",
    title: "Foundational Book",
    author: "Author One",
    why: "Prezinta cadrul principal.",
    descriptionSourceBased: "Descriere documentata unu.",
    editorialDifference: "Construieste fundamentul.",
    limitations: "Text dificil.",
  },
  {
    id: "book-alternative",
    editorialRole: "alternative",
    title: "Alternative Book",
    author: "Author Two",
    why: "Ofera o pozitie alternativa.",
    descriptionSourceBased: "Descriere documentata doi.",
    editorialDifference: "Contesta cadrul principal.",
    limitations: "Pozitie controversata.",
  },
  {
    id: "book-complementary",
    editorialRole: "complementary",
    title: "Complementary Book",
    author: "Author Three",
    why: "Adauga context practic.",
    descriptionSourceBased: "Descriere documentata trei.",
    editorialDifference: "Completeaza celelalte perspective.",
    limitations: "Acopera numai o parte a temei.",
  },
];

const analysis: AnalysisResponse = {
  original: "Respect regula chiar daca produce suferinta?",
  translation: "Fallback local.",
  category: "ethics",
  categoryReason: "Test DEVTOOLS.",
  confidence: "high",
  semanticConcepts: ["moral_judgment"],
  semanticConflicts: ["regula vs consecinte"],
  directionScores: [
    {
      direction: "deontology",
      label: "Deontologie",
      parentCategory: "ethics",
      score: 6,
      evidence: ["test"],
    },
  ],
  semanticPath: ["ethics", "deontology"],
  clarificationCandidates: [],
  confirmedDirection: "deontology",
  intent: "normative",
  intentReason: "Test DEVTOOLS.",
  ethicsSubtag: "deontic",
  sources,
};

const validOutput = {
  reformulatedQuestion: "Este regula obligatorie chiar si cand produce rau?",
  explanation: "Intrebarea opune datoria efectelor actiunii.",
  bookConnections: sources.map((source) => ({
    bookId: source.id,
    text: `Conexiune distincta pentru rolul ${source.editorialRole}.`,
  })),
};

function groqResponse(content: string, ok = true, status = 200): Response {
  return new Response(
    JSON.stringify({ choices: [{ message: { content } }] }),
    { status: ok ? status : status },
  );
}

function fetchReturning(response: Response): typeof fetch {
  return (async () => response) as typeof fetch;
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

async function expectAtomicFallback(
  name: string,
  fetchImpl: typeof fetch,
  timeoutMs = 50,
) {
  const result = await enhanceTranslation(analysis, {
    apiKey: "test-key",
    fetchImpl,
    timeoutMs,
  });
  assert(result === analysis, `${name}: raspunsul trebuia respins integral.`);
  assert(
    result.sources.every((source) => !source.contextualDescription),
    `${name}: fallback-ul nu trebuie sa pastreze descrieri cloud partiale.`,
  );
}

async function main() {
  let capturedBody: Record<string, unknown> | undefined;
  let calls = 0;
  const successFetch = (async (_input, init) => {
    calls += 1;
    capturedBody = JSON.parse(String(init?.body)) as Record<string, unknown>;
    return groqResponse(JSON.stringify(validOutput));
  }) as typeof fetch;

  const success = await enhanceTranslation(analysis, {
    apiKey: "test-key",
    fetchImpl: successFetch,
  });
  assert(calls === 1, "Succes: trebuie sa existe un singur fetch pentru traducere si carti.");
  assert(success.reformulatedQuestion === validOutput.reformulatedQuestion, "Succes: reformularea lipseste.");
  assert(success.translation === validOutput.explanation, "Succes: explicatia lipseste.");
  assert(
    success.sources.every((source, index) =>
      source.contextualDescription === validOutput.bookConnections[index].text
    ),
    "Succes: descrierile contextualizate nu respecta ordinea locala.",
  );

  const messages = capturedBody?.messages as Array<{ content?: string }>;
  const prompt = JSON.parse(messages[1].content ?? "{}") as {
    selectedBooks?: Array<Record<string, unknown>>;
  };
  assert(prompt.selectedBooks?.length === 3, "Prompt: trebuie trimise exact cele 3 carti locale.");
  const allowedKeys = [
    "id",
    "editorialRole",
    "title",
    "author",
    "descriptionSourceBased",
    "recommendationRationale",
    "editorialDifference",
    "limitations",
  ].sort();
  assert(
    prompt.selectedBooks.every((book) =>
      JSON.stringify(Object.keys(book).sort()) === JSON.stringify(allowedKeys)
    ),
    "Prompt: o carte contine campuri neaprobate sau ii lipsesc campuri.",
  );

  await expectAtomicFallback(
    "HTTP invalid",
    fetchReturning(new Response("provider error", { status: 503 })),
  );
  await expectAtomicFallback(
    "JSON invalid",
    fetchReturning(groqResponse("{invalid-json")),
  );

  const missing = { ...validOutput, bookConnections: validOutput.bookConnections.slice(0, 2) };
  await expectAtomicFallback(
    "ID lipsa",
    fetchReturning(groqResponse(JSON.stringify(missing))),
  );

  const duplicate = {
    ...validOutput,
    bookConnections: [
      validOutput.bookConnections[0],
      validOutput.bookConnections[0],
      validOutput.bookConnections[2],
    ],
  };
  await expectAtomicFallback(
    "ID duplicat",
    fetchReturning(groqResponse(JSON.stringify(duplicate))),
  );

  const foreign = {
    ...validOutput,
    bookConnections: validOutput.bookConnections.map((item, index) =>
      index === 1 ? { ...item, bookId: "foreign-book" } : item
    ),
  };
  await expectAtomicFallback(
    "ID strain",
    fetchReturning(groqResponse(JSON.stringify(foreign))),
  );

  const reordered = {
    ...validOutput,
    bookConnections: [
      validOutput.bookConnections[1],
      validOutput.bookConnections[0],
      validOutput.bookConnections[2],
    ],
  };
  await expectAtomicFallback(
    "ID reordonat",
    fetchReturning(groqResponse(JSON.stringify(reordered))),
  );

  let abortObserved = false;
  const hangingFetch = ((_input: unknown, init?: RequestInit) =>
    new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => {
        abortObserved = true;
        reject(new DOMException("Aborted", "AbortError"));
      });
    })) as typeof fetch;
  await expectAtomicFallback("Timeout/abort", hangingFetch, 5);
  assert(abortObserved, "Timeout/abort: semnalul AbortController nu a fost declansat.");

  let noKeyCalls = 0;
  const noKey = await enhanceTranslation(analysis, {
    apiKey: "",
    fetchImpl: (async () => {
      noKeyCalls += 1;
      return groqResponse(JSON.stringify(validOutput));
    }) as typeof fetch,
  });
  assert(noKey === analysis, "Fara cheie: trebuie pastrat rezultatul local.");
  assert(noKeyCalls === 0, "Fara cheie: fetch nu trebuie apelat.");

  const emptyAnalysis = { ...analysis, sources: [] };
  const emptyOutput = { ...validOutput, bookConnections: [] };
  const emptyResult = await enhanceTranslation(emptyAnalysis, {
    apiKey: "test-key",
    fetchImpl: fetchReturning(groqResponse(JSON.stringify(emptyOutput))),
  });
  assert(emptyResult.sources.length === 0, "Surse goale: comportamentul local trebuie pastrat.");
  assert(Boolean(emptyResult.reformulatedQuestion), "Surse goale: traducerea cloud poate ramane activa.");

  console.log("DEVTOOLS: contractul cloud M2 si fallback-ul atomic au trecut toate scenariile.");
}

main().catch((error) => {
  console.error("DEVTOOLS: testul cloud M2 a esuat:", error);
  process.exitCode = 1;
});
