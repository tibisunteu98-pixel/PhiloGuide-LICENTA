import { AnalysisResponse } from "@/lib/analysis-types";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "openai/gpt-oss-20b";
const TIMEOUT_MS = 8_000;
const MAX_REFORMULATION_LENGTH = 500;
const MAX_EXPLANATION_LENGTH = 1_200;

type CloudTranslation = {
  reformulatedQuestion: string;
  explanation: string;
};

function isCloudTranslation(value: unknown): value is CloudTranslation {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.reformulatedQuestion === "string" &&
    candidate.reformulatedQuestion.trim().length > 0 &&
    candidate.reformulatedQuestion.length <= MAX_REFORMULATION_LENGTH &&
    typeof candidate.explanation === "string" &&
    candidate.explanation.trim().length > 0 &&
    candidate.explanation.length <= MAX_EXPLANATION_LENGTH
  );
}

function activeDirections(analysis: AnalysisResponse) {
  return analysis.directionScores
    .filter((item) => item.score >= 2)
    .slice(0, 3)
    .map(({ direction, label, parentCategory, score }) => ({
      direction,
      label,
      parentCategory,
      score,
    }));
}

export async function enhanceTranslation(
  analysis: AnalysisResponse,
): Promise<AnalysisResponse> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return analysis;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: process.env.GROQ_MODEL ?? DEFAULT_MODEL,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "Esti stratul de reformulare filosofica al aplicatiei PhiloGuide. Foloseste analiza SMS oferita drept context autoritativ. Nu schimba clasificarea, nu inventa directii, concepte, autori sau surse si nu raspunde definitiv dilemei utilizatorului. Reformuleaza intrebarea in romana clara si explica pe scurt problema filosofica identificata, accesibil unui cititor fara pregatire de specialitate.",
          },
          {
            role: "user",
            content: JSON.stringify({
              originalThought: analysis.original,
              category: analysis.category,
              confidence: analysis.confidence,
              confirmedDirection: analysis.confirmedDirection ?? null,
              activeDirections: activeDirections(analysis),
              semanticConcepts: analysis.semanticConcepts,
              semanticConflicts: analysis.semanticConflicts,
              intent: analysis.intent,
              localTranslation: analysis.translation,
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
              },
              required: ["reformulatedQuestion", "explanation"],
              additionalProperties: false,
            },
          },
        },
      }),
    });

    if (!response.ok) return analysis;

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) return analysis;

    const parsed: unknown = JSON.parse(content);
    if (!isCloudTranslation(parsed)) return analysis;

    return {
      ...analysis,
      reformulatedQuestion: parsed.reformulatedQuestion.trim(),
      translation: parsed.explanation.trim(),
    };
  } catch {
    return analysis;
  } finally {
    clearTimeout(timeout);
  }
}
