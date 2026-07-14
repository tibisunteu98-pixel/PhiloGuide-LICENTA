import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth-session";
import { getAnalyticsIdentityHash } from "@/lib/analytics-identity";
import { recordAnalyticsEvent } from "@/lib/analytics-store";
import { parsePageView } from "@/lib/analytics-contract";
import { enforceRateLimits, networkIdentityFromHeaders } from "@/lib/rate-limit";
import { guardJsonRequest, rateLimitResponse } from "@/lib/request-guard";

export async function POST(request: NextRequest) {
  const guarded = await guardJsonRequest(request, 1024);
  if (!guarded.ok) return guarded.response;
  const values = parsePageView(guarded.body);
  if (!values) return NextResponse.json({ error: "Invalid page view." }, { status: 400 });
  const identityHash = await getAnalyticsIdentityHash();
  const user = await getCurrentUser();
  const identity = user ? `user:${user.id}` : `guest:${identityHash}:${networkIdentityFromHeaders(request.headers)}`;
  const rate = enforceRateLimits([{ scope: "page-view-minute", identity, limit: 30, windowMs: 60_000 }]);
  if (!rate.allowed) return rateLimitResponse(rate.retryAfterSeconds);
  recordAnalyticsEvent(db, { eventKey: `page:${identityHash}:${values.route}:${values.viewId}`, type: "page_view", userId: user?.id, anonymousIdHash: identityHash, route: values.route });
  return new NextResponse(null, { status: 204 });
}
