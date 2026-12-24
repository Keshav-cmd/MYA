import { z } from "zod";
import { CatalogProviderError } from "../errors";
import { cleanText, normalizeIsbn, plainDescription, positiveInteger, provenanceFor, publishedDate, routeId, safeProviderUrl, sourceUrl, textList } from "../normalize";
import type { CatalogBook, CatalogProvider, CatalogSource, ProviderSearchResult } from "../types";
import { fetchProviderJson, type FetchImplementation } from "./shared";

const googleVolumeSchema = z.object({
  id: z.string().min(1),
  volumeInfo: z.object({
    title: z.unknown().optional(), subtitle: z.unknown().optional(), authors: z.unknown().optional(), description: z.unknown().optional(),
    industryIdentifiers: z.array(z.unknown()).nullish(), publisher: z.unknown().optional(), publishedDate: z.unknown().optional(),
    language: z.unknown().optional(), pageCount: z.unknown().optional(), imageLinks: z.record(z.string(), z.unknown()).nullish(),
    infoLink: z.unknown().optional(), canonicalVolumeLink: z.unknown().optional(), categories: z.unknown().optional(),
  }).optional(),
});

const searchSchema = z.object({ totalItems: z.number().optional(), items: z.array(z.unknown()).optional() });
const provider: CatalogProvider = "google_books";

function identifiers(value: unknown[]): string[] {
  return value.flatMap((item) => {
    if (typeof item !== "object" || item === null || !("identifier" in item)) return [];
    const isbn = normalizeIsbn(item.identifier);
    return isbn ? [isbn] : [];
  });
}

export function normalizeGoogleVolume(value: unknown): CatalogBook | null {
  const parsed = googleVolumeSchema.safeParse(value);
  if (!parsed.success || !parsed.data.volumeInfo) return null;
  const raw = parsed.data;
  const info = raw.volumeInfo!;
  const title = cleanText(info.title);
  if (!title) return null;
  const isbns = [...new Set(identifiers(info.industryIdentifiers ?? []))];
  const isbn10 = isbns.find((isbn) => isbn.length === 10) ?? null;
  const isbn13 = isbns.find((isbn) => isbn.length === 13) ?? null;
  const cover = [info.imageLinks?.thumbnail, info.imageLinks?.smallThumbnail, info.imageLinks?.medium, info.imageLinks?.small]
    .map((url) => safeProviderUrl(url, provider, true)).find(Boolean) ?? null;
  const url = safeProviderUrl(info.canonicalVolumeLink, provider) ?? safeProviderUrl(info.infoLink, provider) ?? sourceUrl(provider, raw.id, "volume");
  const source: CatalogSource = { provider, externalId: raw.id, url, kind: "volume" };
  const book: CatalogBook = {
    id: routeId(provider, raw.id), title, subtitle: cleanText(info.subtitle), authors: textList(info.authors), description: plainDescription(info.description),
    isbn10, isbn13, isbnCandidates: isbns.slice(0, 20), publisher: cleanText(info.publisher), publishedDate: publishedDate(info.publishedDate),
    language: cleanText(info.language), pageCount: positiveInteger(info.pageCount), coverUrl: cover, genres: textList(info.categories, 8),
    primaryProvider: provider, sources: [source], provenance: {},
  };
  book.provenance = provenanceFor(book, provider);
  return book;
}

export type GoogleAdapterOptions = { key?: string; fetchImpl?: FetchImplementation; timeoutMs?: number };

export function createGoogleAdapter(options: GoogleAdapterOptions = {}) {
  const key = options.key ?? process.env.GOOGLE_BOOKS_API_KEY?.trim();
  return {
    async search(query: string, page = 1, signal?: AbortSignal): Promise<ProviderSearchResult> {
      if (!key) return { books: [], hasMore: false, state: "not_configured" };
      const url = new URL("https://www.googleapis.com/books/v1/volumes");
      url.search = new URLSearchParams({ q: query, key, maxResults: "10", startIndex: String((page - 1) * 10), printType: "books", orderBy: "relevance" }).toString();
      const response = await fetchProviderJson(url, provider, { fetchImpl: options.fetchImpl, signal, timeoutMs: options.timeoutMs });
      const parsed = searchSchema.safeParse(response);
      if (!parsed.success) throw new CatalogProviderError("invalid_response", provider);
      const books = (parsed.data.items ?? []).map(normalizeGoogleVolume).filter((book): book is CatalogBook => Boolean(book));
      return { books, hasMore: parsed.data.totalItems === undefined ? books.length === 10 : parsed.data.totalItems > page * 10, state: "ok" };
    },
    async getBook(id: string, signal?: AbortSignal): Promise<CatalogBook | null> {
      if (!key) throw new CatalogProviderError("not_configured", provider);
      const url = new URL(`https://www.googleapis.com/books/v1/volumes/${encodeURIComponent(id)}`);
      url.searchParams.set("key", key);
      const response = await fetchProviderJson(url, provider, { fetchImpl: options.fetchImpl, signal, timeoutMs: options.timeoutMs });
      if (response === null) return null;
      const book = normalizeGoogleVolume(response);
      if (!book) throw new CatalogProviderError("invalid_response", provider);
      return book;
    },
  };
}
