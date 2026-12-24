import { catalogFailureStatus, searchCatalog } from "@/lib/catalog/service";
import { catalogSearchParamsSchema, catalogSearchResponseSchema } from "@/lib/catalog/validation";
import { catalogLimit, clientKey, createRateLimiter } from "@/lib/catalog/rate-limit";

export const runtime = "nodejs";
const limiter = createRateLimiter(catalogLimit());
const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  const limit = limiter(clientKey(request));
  if (!limit.allowed) return Response.json({ error: { code: "rate_limited", message: "Too many searches. Please wait a moment." } }, { status: 429, headers: { ...headers, "Retry-After": String(limit.retryAfter) } });
  const url = new URL(request.url);
  const parsed = catalogSearchParamsSchema.safeParse({ q: url.searchParams.get("q")?.trim() || undefined, genre: url.searchParams.get("genre") || undefined, page: url.searchParams.get("page") || undefined });
  if (!parsed.success) return Response.json({ error: { code: "validation", message: parsed.error.issues[0]?.message ?? "Enter a search or choose a genre." } }, { status: 400, headers });
  try {
    const result = await searchCatalog(parsed.data, undefined, request.signal);
    const valid = catalogSearchResponseSchema.parse(result);
    const anyAvailable = valid.providers.google_books === "ok" || valid.providers.open_library === "ok";
    if (!anyAvailable) return Response.json({ ...valid, error: { code: "unavailable", message: "The catalog is temporarily unavailable. Please try again." } }, { status: 503, headers });
    return Response.json(valid, { headers });
  } catch (error) {
    return Response.json({ error: { code: "unavailable", message: "The catalog is temporarily unavailable. Please try again." } }, { status: catalogFailureStatus(error), headers });
  }
}
