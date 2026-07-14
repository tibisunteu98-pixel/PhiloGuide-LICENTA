import { NextRequest, NextResponse } from "next/server";
import { analyzeThought } from "@/lib/analyzer";
import { PhilosophicalDirection } from "@/lib/philosophical-directions";
import { enhanceTranslation } from "@/lib/cloud-translation";

const MAX_THOUGHT_LENGTH = 1_500;

const DIRECTIONS = new Set<PhilosophicalDirection>([
  "existentialism_absurd",
  "stoicism",
  "free_will_determinism",
  "deontology",
  "consequentialism",
  "virtue_ethics",
  "skepticism_knowledge",
  "justice_social_liberty",
]);

export async function POST(request: NextRequest) {
  let body: {
    thought?: unknown;
    confirmedDirection?: unknown;
    finalize?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (typeof body.thought !== "string") {
    return NextResponse.json({ error: "Missing thought text." }, { status: 400 });
  }
  const thought = body.thought?.trim();

  if (!thought) {
    return NextResponse.json(
      { error: "Missing thought text." },
      { status: 400 },
    );
  }

  if (thought.length > MAX_THOUGHT_LENGTH) {
    return NextResponse.json(
      { error: `Thought text exceeds ${MAX_THOUGHT_LENGTH} characters.` },
      { status: 400 },
    );
  }

  if (
    body.confirmedDirection !== undefined &&
    (typeof body.confirmedDirection !== "string" ||
      !DIRECTIONS.has(body.confirmedDirection as PhilosophicalDirection))
  ) {
    return NextResponse.json(
      { error: "Invalid confirmed direction." },
      { status: 400 },
    );
  }

  if (body.finalize !== undefined && typeof body.finalize !== "boolean") {
    return NextResponse.json({ error: "Invalid finalize flag." }, { status: 400 });
  }

  const response = await analyzeThought(
    thought,
    body.confirmedDirection as PhilosophicalDirection | undefined,
  );
  if (body.confirmedDirection !== undefined && !response.confirmedDirection) {
    return NextResponse.json(
      { error: "Confirmed direction is not eligible for this thought." },
      { status: 400 },
    );
  }
  const shouldEnhance =
    body.finalize === true ||
    response.confirmedDirection !== undefined ||
    response.clarificationCandidates.length === 0;
  const finalResponse = shouldEnhance
    ? await enhanceTranslation(response)
    : response;

  return NextResponse.json(finalResponse);
}
