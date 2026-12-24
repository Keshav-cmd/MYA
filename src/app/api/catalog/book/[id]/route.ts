import { catalogFailureStatus, getCatalogBook } from "@/lib/catalog/service";
import { parseRouteId } from "@/lib/catalog/normalize";
import { catalogBookResponseSchema } from "@/lib/catalog/validation";
import { persistBookIfConfigured } from "@/lib/catalog/repository";
import { catalogLimit, clientKey, createRateLimiter } from "@/lib/catalog/rate-limit";

export const runtime = "nodejs";
const limiter = createRateLimiter(catalogLimit());
const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const limit = limiter(clientKey(request));
  if (!limit.allowed) return Response.json({ error: { code: "rate_limited", message: "Too many requests. Please wait a moment." } }, { status: 429, headers: { ...headers, "Retry-After": String(limit.retryAfter) } });
  const { id } = await context.params;
  if (!parseRouteId(id)) return Response.json({ error: { code: "not_found", message: "This book could not be found." } }, { status: 404, headers });
  try {
    const book = await getCatalogBook(id, undefined, request.signal);
    if (!book) return Response.json({ error: { code: "not_found", message: "This book could not be found." } }, { status: 404, headers });
    await persistBookIfConfigured(book);
    return Response.json(catalogBookResponseSchema.parse({ book }), { headers });
  } catch (error) {
    return Response.json({ error: { code: "unavailable", message: "Book details are temporarily unavailable. Please try again." } }, { status: catalogFailureStatus(error), headers });
  }
}
