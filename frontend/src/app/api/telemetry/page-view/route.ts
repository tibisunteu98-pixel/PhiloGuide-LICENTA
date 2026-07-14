import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth-session";
import { getAnalyticsIdentityHash } from "@/lib/analytics-identity";
import { recordAnalyticsEvent } from "@/lib/analytics-store";
import { parsePageView } from "@/lib/analytics-contract";

export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 }); }
  const values = parsePageView(body);
  if (!values) return NextResponse.json({ error: "Invalid page view." }, { status: 400 });
  const identityHash = await getAnalyticsIdentityHash();
  const user = await getCurrentUser();
  recordAnalyticsEvent(db, { eventKey: `page:${identityHash}:${values.route}:${values.viewId}`, type: "page_view", userId: user?.id, anonymousIdHash: identityHash, route: values.route });
  return new NextResponse(null, { status: 204 });
}
