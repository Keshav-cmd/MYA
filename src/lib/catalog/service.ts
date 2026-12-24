import { catalogGenreName, catalogPageSize, catalogQuery } from "../../config/catalog";
import { CatalogProviderError, providerErrorCode } from "./errors";
import { addSource, mergeMissing, parseRouteId, sameWork } from "./normalize";
import { createGoogleAdapter } from "./providers/google";
import { createOpenLibraryAdapter } from "./providers/open-library";
import { providerState } from "./providers/shared";
import type { CatalogBook, CatalogSearchParams, CatalogSearchResponse, ProviderSearchResult } from "./types";

export type CatalogAdapters = {
  google: { search(query: string, page?: number, signal?: AbortSignal): Promise<ProviderSearchResult>; getBook(id: string, signal?: AbortSignal): Promise<CatalogBook | null> };
  openLibrary: { search(query: string, page?: number, signal?: AbortSignal): Promise<ProviderSearchResult>; getBook(id: string, signal?: AbortSignal): Promise<CatalogBook | null>; findByIsbn?(isbn: string, signal?: AbortSignal): Promise<CatalogBook | null> };
};

let defaultAdapters: CatalogAdapters | undefined;
export function getCatalogAdapters(): CatalogAdapters {
  return defaultAdapters ??= { google: createGoogleAdapter(), openLibrary: createOpenLibraryAdapter() };
}

function failed(error: unknown): ProviderSearchResult {
  return { books: [], hasMore: false, state: error instanceof CatalogProviderError && error.code === "not_configured" ? "not_configured" : providerState(error) };
}

export async function searchCatalog(params: CatalogSearchParams, adapters: CatalogAdapters = getCatalogAdapters(), signal?: AbortSignal): Promise<CatalogSearchResponse> {
  const query = catalogQuery(params.q, params.genre);
  const [googleResult, openResult] = await Promise.allSettled([
    adapters.google.search(query, params.page, signal),
    adapters.openLibrary.search(query, params.page, signal),
  ]);
  const google = googleResult.status === "fulfilled" ? googleResult.value : failed(googleResult.reason);
  const open = openResult.status === "fulfilled" ? openResult.value : failed(openResult.reason);
  const googleBooks = [...google.books];
  const openBooks: CatalogBook[] = [];
  for (const candidate of open.books) {
    const matchIndex = googleBooks.findIndex((book) => sameWork(book, candidate));
    if (matchIndex >= 0) {
      const matched = googleBooks[matchIndex];
      if (matched) googleBooks[matchIndex] = candidate.sources.reduce((book, source) => addSource(book, source), matched);
      continue;
    }
    if (openBooks.some((book) => book.id === candidate.id || sameWork(book, candidate))) continue;
    openBooks.push(candidate);
  }
  return {
    query: params.q ?? catalogGenreName(params.genre) ?? query,
    genre: params.genre ?? null,
    page: params.page,
    pageSize: catalogPageSize,
    google: googleBooks,
    openLibrary: openBooks,
    providers: { google_books: google.state, open_library: open.state },
    hasMore: google.hasMore || open.hasMore,
  };
}

export async function getCatalogBook(id: string, adapters: CatalogAdapters = getCatalogAdapters(), signal?: AbortSignal): Promise<CatalogBook | null> {
  const parsed = parseRouteId(id);
  if (!parsed) return null;
  const primary = parsed.provider === "google_books" ? adapters.google : adapters.openLibrary;
  const book = await primary.getBook(parsed.externalId, signal);
  if (!book) return null;
  if (parsed.provider === "google_books" && adapters.openLibrary.findByIsbn && (!book.description || !book.coverUrl || !book.publisher)) {
    const isbn = book.isbn13 ?? book.isbn10;
    if (isbn) {
      try {
        const supplement = await adapters.openLibrary.findByIsbn(isbn, signal);
        if (supplement && sameWork(book, supplement)) return mergeMissing(book, supplement);
      } catch { /* The primary book remains valid if supplementation is unavailable. */ }
    }
  }
  return book;
}

export function catalogFailureStatus(error: unknown): number {
  const code = providerErrorCode(error);
  return code === "not_found" ? 404 : code === "rate_limited" ? 429 : 503;
}
