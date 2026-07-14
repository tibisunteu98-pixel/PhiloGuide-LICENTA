import { AnalysisResponse } from "@/lib/analysis-types";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "openai/gpt-oss-20b";
const TIMEOUT_MS = 8_000;
const MAX_REFORMULATION_LENGTH = 500;
const MAX_EXPLANATION_LENGTH = 1_200;
const MAX_BOOK_CONNECTION_LENGTH = 900;
const MAX_PROVIDER_RESPONSE_BYTES = 32 * 1024;
const MAX_COMPLETION_TOKENS = 1_400;

type CloudTranslation = {
  reformulatedQuestion: string;
  explanation: string;
  bookConnections: Array<{
    bookId: string;
    text: string;
  }>;
};

type CloudTranslationOptions = {
  apiKey?: string;
  fetchImpl?: typeof fetch;
  model?: string;
  timeoutMs?: number;
};

function isCloudTranslation(
  value: unknown,
  expectedBookIds: string[],
): value is CloudTranslation {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  if (
    typeof candidate.reformulatedQuestion === "string" &&
    candidate.reformulatedQuestion.trim().length > 0 &&
    candidate.reformulatedQuestion.length <= MAX_REFORMULATION_LENGTH &&
    typeof candidate.explanation === "string" &&
    candidate.explanation.trim().length > 0 &&
    candidate.explanation.length <= MAX_EXPLANATION_LENGTH
  ) {
    if (!Array.isArray(candidate.bookConnections)) return false;
    if (candidate.bookConnections.length !== expectedBookIds.length) return false;

    return candidate.bookConnections.every((connection, index) => {
      if (!connection || typeof connection !== "object") return false;
      const item = connection as Record<string, unknown>;
      return (
        item.bookId === expectedBookIds[index] &&
        typeof item.text === "string" &&
        item.text.trim().length > 0 &&
        item.text.length <= MAX_BOOK_CONNECTION_LENGTH
      );
    });
  }

  return false;
}

function activeDirections(analysis: AnalysisResponse) {
  return analysis.directionScores
    .filter((item) => item.score >= 2)
    .slice(0, 3)
    .map(({ direction, label, parentCategory, score, kind }) => ({
      direction,
      label,
      parentCategory,
      score,
      kind,
    }));
}

function semanticGuard(analysis: AnalysisResponse) {
  const confirmed = analysis.confirmedDirection
    ? analysis.directionScores.find(
        (item) => item.direction === analysis.confirmedDirection,
      )
    : undefined;

  if (!analysis.confirmedDirection) {
    return {
      mode: "generalFallback" as const,
      instruction:
        "Nu exista directionId confirmat. Explica legatura cu intrebarea fara a pretinde ca SMS a clasificat-o intr-o directie filosofica.",
    };
  }

  if (!confirmed) return null;
  if (
    confirmed.kind !== "philosophicalDirection" &&
    confirmed.kind !== "editorialProblemArea"
  ) {
    return null;
  }

  if (analysis.confirmedDirection === "general_ethics") {
    if (
      confirmed.kind !== "editorialProblemArea" ||
      confirmed.parentCategory !== "ethics" ||
      !Number.isFinite(analysis.moralDomain.score) ||
      !Array.isArray(analysis.moralDomain.evidence) ||
      !analysis.moralDomain.evidence.every((item) => typeof item === "string")
    ) {
      return null;
    }
    return {
      mode: "generalEthics" as const,
      kind: confirmed.kind,
      moralDomain: analysis.moralDomain,
      instruction:
        "general_ethics este o arie morala pre-teoretica, nu o teorie sau scoala si nu o a cincea teorie etica. Nu inventa un criteriu D/C/V/J si nu afirma ca utilizatorul a ales o teorie. Prezinta cartea lui Blackburn ca introducere generala care ajuta la examinarea intrebarii morale.",
    };
  }

  if (confirmed.kind !== "philosophicalDirection") return null;
  return {
    mode: "specificDirection" as const,
    kind: confirmed.kind,
  };
}

async function readLimitedResponseText(response: Response, maxBytes: number) {
  const declared = response.headers.get("content-length");
  if (declared && Number(declared) > maxBytes) return null;
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let total = 0;
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
  return text + decoder.decode();
}

function logCloudFallback(reason: string) {
  console.warn(`[PhiloGuide cloud fallback] ${reason}`);
}

export async function enhanceTranslation(
  analysis: AnalysisResponse,
  options: CloudTranslationOptions = {},
): Promise<AnalysisResponse> {
  const apiKey = options.apiKey ?? process.env.GROQ_API_KEY;
  if (!apiKey) return analysis;

  const guard = semanticGuard(analysis);
  if (!guard) {
    logCloudFallback("invalid-local-semantic-context");
    return analysis;
  }

  const selectedSources = analysis.sources.slice(0, 3);
  const expectedBookIds = selectedSources.map((source) => source.id);
  const fetchImpl = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? TIMEOUT_MS,
  );

  try {
    const response = await fetchImpl(GROQ_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: options.model ?? process.env.GROQ_MODEL ?? DEFAULT_MODEL,
        temperature: 0.2,
        max_completion_tokens: MAX_COMPLETION_TOKENS,
        messages: [
          {
            role: "system",
            content:
              "Esti stratul de reformulare filosofica al aplicatiei PhiloGuide. Foloseste analiza SMS si selectia editoriala locala drept context autoritativ. Nu schimba clasificarea, ordinea sau selectia cartilor, nu inventa directii, concepte, criterii, autori ori continut si nu raspunde definitiv dilemei utilizatorului. Reformuleaza intrebarea in romana clara, explica pe scurt problema filosofica si scrie pentru fiecare carte selectata un singur text contextualizat. Fiecare text trebuie sa lege ce a inteles SMS din input de modul documentat in care cartea abordeaza tema si sa pastreze distinct rolul editorial al cartii. Respecta literal semanticGuard; general_ethics este o arie pre-teoretica, iar generalFallback nu este o clasificare semantica.",
          },
          {
            role: "user",
            content: JSON.stringify({
              originalThought: analysis.original,
              category: analysis.category,
              confidence: analysis.confidence,
              confirmedDirection: analysis.confirmedDirection ?? null,
              semanticGuard: guard,
              activeDirections: activeDirections(analysis),
              semanticConcepts: analysis.semanticConcepts,
              semanticConflicts: analysis.semanticConflicts,
              intent: analysis.intent,
              localTranslation: analysis.translation,
              selectedBooks: selectedSources.map((source) => ({
                id: source.id,
                editorialRole: source.editorialRole,
                title: source.title,
                author: source.author,
                descriptionSourceBased: source.descriptionSourceBased ?? "",
                recommendationRationale: source.why,
                editorialDifference: source.editorialDifference ?? "",
                limitations: source.limitations ?? "",
              })),
            }),
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "philoguide_translation",
            strict: true,
            schema: {
              type: "object",
              properties: {
                reformulatedQuestion: {
                  type: "string",
                  description:
                    "Reformularea filosofica accesibila a intrebarii utilizatorului.",
                },
                explanation: {
                  type: "string",
                  description:
                    "Explicatie scurta a problemei filosofice, fara raspuns definitiv.",
                },
                bookConnections: {
                  type: "array",
                  description:
                    "Conexiunile contextualizate pentru cartile selectate, in exact aceeasi ordine.",
                  minItems: expectedBookIds.length,
                  maxItems: expectedBookIds.length,
                  items: {
                    type: "object",
                    properties: {
                      bookId: {
                        type: "string",
                        ...(expectedBookIds.length > 0
                          ? { enum: expectedBookIds }
                          : {}),
                      },
                      text: {
                        type: "string",
                        description:
                          "Legatura dintre inputul interpretat de SMS si contributia documentata, distincta, a cartii.",
                      },
                    },
                    required: ["bookId", "text"],
                    additionalProperties: false,
                  },
                },
              },
              required: [
                "reformulatedQuestion",
                "explanation",
                "bookConnections",
              ],
              additionalProperties: false,
            },
          },
        },
      }),
    });

    if (!response.ok) {
      logCloudFallback("provider-status");
      return analysis;
    }

    const responseText = await readLimitedResponseText(response, MAX_PROVIDER_RESPONSE_BYTES);
    if (responseText === null) {
      logCloudFallback("provider-response-too-large");
      return analysis;
    }
    const payload = JSON.parse(responseText) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) {
      logCloudFallback("provider-empty-content");
      return analysis;
    }

    const parsed: unknown = JSON.parse(content);
    if (!isCloudTranslation(parsed, expectedBookIds)) {
      logCloudFallback("provider-schema-invalid");
      return analysis;
    }

    return {
      ...analysis,
      reformulatedQuestion: parsed.reformulatedQuestion.trim(),
      translation: parsed.explanation.trim(),
      sources: analysis.sources.map((source, index) => {
        const connection = parsed.bookConnections[index];
        return connection
          ? { ...source, contextualDescription: connection.text.trim() }
          : source;
      }),
    };
  } catch {
    logCloudFallback("provider-error-or-timeout");
    return analysis;
  } finally {
    clearTimeout(timeout);
  }
}
