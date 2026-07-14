import { NextRequest, NextResponse } from "next/server";
import { analyzeThought } from "@/lib/analyzer";
import { PhilosophicalDirection } from "@/lib/philosophical-directions";
import { enhanceTranslation } from "@/lib/cloud-translation";
import { getCurrentUser } from "@/lib/auth-session";
import { db } from "@/lib/db/client";
import { saveFinalRecommendation } from "@/lib/recommendation-store";
import { areValidFinalSourceIds, isFinalAnalysis, shouldUseCloudEnhancement } from "@/lib/analysis-finality";
import { sourceCatalog } from "@/data/sources";
import { getAnalyticsIdentityHash } from "@/lib/analytics-identity";
import { recordAnalyticsEvent, type AnalyticsDirection } from "@/lib/analytics-store";
import { enforceRateLimits, networkIdentityFromHeaders } from "@/lib/rate-limit";
import { guardJsonRequest, hasOnlyKeys, rateLimitResponse } from "@/lib/request-guard";
import { analysisAiRules, analysisGeneralRules } from "@/lib/analysis-rate-policy";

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
  "general_ethics",
]);
const SOURCE_IDS = new Set(sourceCatalog.map((source) => source.id));

export async function POST(request: NextRequest) {
  const guarded = await guardJsonRequest(request, 8 * 1024);
  if (!guarded.ok) return guarded.response;
  if (!hasOnlyKeys(guarded.body, ["thought", "confirmedDirection", "finalize", "requestId"])) {
    return NextResponse.json({ error: "Invalid analysis body." }, { status: 400 });
  }
  const user = await getCurrentUser();
  const identityHash = await getAnalyticsIdentityHash();
  const networkIdentity = networkIdentityFromHeaders(request.headers);
  const rateIdentity = user ? `user:${user.id}` : `guest:${identityHash}:${networkIdentity}`;
  const generalRate = enforceRateLimits(analysisGeneralRules(Boolean(user), rateIdentity));
  if (!generalRate.allowed) return rateLimitResponse(generalRate.retryAfterSeconds);

  const body = guarded.body as {
    thought?: unknown;
    confirmedDirection?: unknown;
    finalize?: unknown;
    requestId?: unknown;
  };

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
  if (body.requestId !== undefined && (typeof body.requestId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.requestId))) {
    return NextResponse.json({ error: "Invalid analysis request id." }, { status: 400 });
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
  const finalAnalysis = isFinalAnalysis({
    finalize: body.finalize === true,
    confirmed: response.confirmedDirection !== undefined,
    clarificationCount: response.clarificationCandidates.length,
  });
  let aiQuotaAllowed = false;
  if (finalAnalysis) {
    const aiRate = enforceRateLimits(analysisAiRules(Boolean(user), rateIdentity));
    aiQuotaAllowed = aiRate.allowed;
  }
  const useCloudEnhancement = shouldUseCloudEnhancement({ finalAnalysis, aiQuotaAllowed });
  const finalResponse = useCloudEnhancement
    ? await enhanceTranslation(response)
    : response;

  if (finalAnalysis) {
    if (typeof body.requestId !== "string") return NextResponse.json({ error: "Missing analysis request id." }, { status: 400 });
    const directionCandidate = finalResponse.confirmedDirection ?? finalResponse.directionScores.find((item) => item.score >= 2)?.direction;
    const direction = directionCandidate && DIRECTIONS.has(directionCandidate as PhilosophicalDirection) ? directionCandidate as AnalyticsDirection : undefined;
    const sourceIds = finalResponse.sources.map((source) => source.id);
    if (!areValidFinalSourceIds(sourceIds, SOURCE_IDS)) return NextResponse.json({ error: "Invalid final recommendation sources." }, { status: 500 });
    if (user) {
      saveFinalRecommendation(db, {
        userId: user.id,
        requestId: body.requestId,
        question: thought,
        sourceIds,
        direction,
        analyticsIdentityHash: identityHash,
      });
    } else {
      recordAnalyticsEvent(db, { eventKey: `analysis:${identityHash}:${body.requestId}`, type: "analysis_finalized", anonymousIdHash: identityHash, requestId: body.requestId, direction, recommendationCount: sourceIds.length });
    }
  }

  return NextResponse.json(finalResponse);
}
