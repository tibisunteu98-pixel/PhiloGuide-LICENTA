import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth-session";
import { getAnalyticsIdentityHash } from "@/lib/analytics-identity";
import { recordAnalyticsEvent } from "@/lib/analytics-store";
import { newId } from "@/lib/auth-core";
import { resolveOutbound } from "@/lib/analytics-contract";
import { enforceRateLimits, networkIdentityFromHeaders } from "@/lib/rate-limit";
import { rateLimitResponse } from "@/lib/request-guard";

export async function GET(request: NextRequest, { params }: RouteContext<"/out/books/[sourceId]">) {
  const { sourceId } = await params;
  const outbound = resolveOutbound(sourceId, request.nextUrl.searchParams.get("context"));
  if (!outbound) return NextResponse.json({ error: "Invalid external book link." }, { status: 404 });
  const identityHash = await getAnalyticsIdentityHash();
  const user = await getCurrentUser();
  const identity = user ? `user:${user.id}` : `guest:${identityHash}:${networkIdentityFromHeaders(request.headers)}`;
  const rate = enforceRateLimits([{ scope: "outbound-minute", identity, limit: 30, windowMs: 60_000 }]);
  if (!rate.allowed) return rateLimitResponse(rate.retryAfterSeconds);
  recordAnalyticsEvent(db, { eventKey: `outbound:${newId()}`, type: "outbound_book_open", userId: user?.id, anonymousIdHash: identityHash, sourceId: outbound.sourceId, context: outbound.context });
  return NextResponse.redirect(outbound.url, 303);
}
