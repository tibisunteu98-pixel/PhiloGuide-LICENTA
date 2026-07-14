import { sourceCatalog } from "@/data/sources";
import type { OutboundContext } from "@/lib/analytics-store";

const PAGE_ROUTES = new Set(["/", "/login", "/profile", "/admin/reports"]);
const OUTBOUND_CONTEXTS = new Set<OutboundContext>(["analysis", "explore", "profile"]);
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function parsePageView(body: unknown) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const values = body as Record<string, unknown>;
  if (Object.keys(values).some((key) => key !== "route" && key !== "viewId")) return null;
  if (typeof values.route !== "string" || !PAGE_ROUTES.has(values.route) || typeof values.viewId !== "string" || !UUID_V4.test(values.viewId)) return null;
  return { route: values.route, viewId: values.viewId };
}

export function resolveOutbound(sourceId: string, context: string | null) {
  if (!context || !OUTBOUND_CONTEXTS.has(context as OutboundContext)) return null;
  const source = sourceCatalog.find((item) => item.id === sourceId);
  return source ? { sourceId: source.id, url: source.sourceUrl, context: context as OutboundContext } : null;
}
