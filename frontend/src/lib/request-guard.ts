import { NextRequest, NextResponse } from "next/server";

type GuardSuccess = { ok: true; body: unknown };
type GuardFailure = { ok: false; response: NextResponse };

function error(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

export function isSameOriginRequest(request: NextRequest) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const forwardedHost = process.env.PHILOGUIDE_TRUST_PROXY === "true"
    ? request.headers.get("x-forwarded-host")?.split(",")[0]?.trim()
    : undefined;
  const host = forwardedHost ?? request.headers.get("host");
  if (!host) return false;
  const forwardedProto = process.env.PHILOGUIDE_TRUST_PROXY === "true"
    ? request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim()
    : undefined;
  const protocol = forwardedProto ?? request.nextUrl.protocol.replace(":", "");
  return origin === `${protocol}://${host}`;
}

async function readLimitedBody(request: NextRequest, maxBytes: number) {
  const declared = request.headers.get("content-length");
  if (declared && (!/^\d+$/.test(declared) || Number(declared) > maxBytes)) return null;
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged;
}

export async function guardJsonRequest(request: NextRequest, maxBytes: number): Promise<GuardSuccess | GuardFailure> {
  if (!isSameOriginRequest(request)) return { ok: false, response: error(403, "Forbidden origin.") };
  const contentType = request.headers.get("content-type")?.split(";", 1)[0]?.trim().toLowerCase();
  if (contentType !== "application/json") return { ok: false, response: error(415, "Content-Type must be application/json.") };
  const bytes = await readLimitedBody(request, maxBytes);
  if (!bytes) return { ok: false, response: error(413, "Request body too large.") };
  try {
    return { ok: true, body: JSON.parse(new TextDecoder().decode(bytes)) as unknown };
  } catch {
    return { ok: false, response: error(400, "Invalid JSON body.") };
  }
}

export function hasOnlyKeys(value: unknown, allowed: readonly string[]): value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const keys = new Set(allowed);
  return Object.keys(value).every((key) => keys.has(key));
}

export function rateLimitResponse(retryAfterSeconds: number) {
  return NextResponse.json(
    { error: "Too many requests. Try again later." },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
  );
}
