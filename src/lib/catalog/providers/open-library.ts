import { z } from "zod";
import { createMemoryCache } from "../memory-cache";
import { CatalogProviderError } from "../errors";
import { cleanText, mergeMissing, normalizeIsbn, plainDescription, provenanceFor, publishedDate, routeId, safeProviderUrl, sourceUrl, textList } from "../normalize";
import type { CatalogBook, CatalogProvider, CatalogSource, ProviderSearchResult } from "../types";
import { fetchProviderJson, type FetchImplementation } from "./shared";

const provider: CatalogProvider = "open_library";
const searchFields = "key,title,subtitle,author_name,isbn,first_publish_year,publisher,language,subject,cover_i,edition_key";
const searchSchema = z.object({ numFound: z.number().optional(), num_found: z.number().optional(), docs: z.array(z.unknown()).optional() });
const workSchema = z.object({ key: z.string().optional(), title: z.unknown().optional(), subtitle: z.unknown().optional(), description: z.unknown().optional(), subjects: z.unknown().optional(), covers: z.array(z.unknown()).nullish(), authors: z.array(z.unknown()).nullish(), by_statement: z.unknown().optional(), publish_date: z.unknown().optional(), first_publish_date: z.unknown().optional(), publishers: z.unknown().optional(), languages: z.array(z.unknown()).nullish(), isbn_10: z.unknown().optional(), isbn_13: z.unknown().optional() });

function openId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const match = /(?:^|\/)(OL\d+[WM])$/.exec(value);
  return match?.[1] ?? null;
}

function coverUrl(value: unknown): string | null {
  if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) return null;
  return `https://covers.openlibrary.org/b/id/${value}-L.jpg?default=false`;
}

function isbns(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map(normalizeIsbn).filter((item): item is string => Boolean(item)))].slice(0, 20);
}

function makeBook(id: string, title: string, data: Partial<CatalogBook>, kind: CatalogSource["kind"]): CatalogBook {
  const source: CatalogSource = { provider, externalId: id, url: sourceUrl(provider, id, kind), kind };
  const book: CatalogBook = {
    id: routeId(provider, id), title, subtitle: null, authors: [], description: null, isbn10: null, isbn13: null, isbnCandidates: [],
    publisher: null, publishedDate: null, language: null, pageCount: null, coverUrl: null, genres: [], primaryProvider: provider, sources: [source], provenance: {}, ...data,
  };
  book.provenance = provenanceFor(book, provider);
  return book;
}

export function normalizeOpenLibrarySearch(value: unknown): CatalogBook | null {
  if (typeof value !== "object" || value === null) return null;
  const raw = value as Record<string, unknown>;
  const id = openId(raw.key);
  const title = cleanText(raw.title);
  if (!id || !title) return null;
  const identifiers = isbns(raw.isbn);
  const kind = id.endsWith("M") ? "edition" : "work";
  return makeBook(id, title, {
    subtitle: cleanText(raw.subtitle), authors: textList(raw.author_name), isbn10: kind === "edition" ? identifiers.find((isbn) => isbn.length === 10) ?? null : null,
    isbn13: kind === "edition" ? identifiers.find((isbn) => isbn.length === 13) ?? null : null, isbnCandidates: identifiers, publisher: kind === "edition" ? textList(raw.publisher, 1)[0] ?? null : null,
    publishedDate: publishedDate(raw.first_publish_year), language: kind === "edition" ? textList(raw.language, 1)[0] ?? null : null, coverUrl: coverUrl(raw.cover_i), genres: textList(raw.subject, 8),
  }, kind);
}

export function normalizeOpenLibraryDetail(value: unknown, id: string): CatalogBook | null {
  const parsed = workSchema.safeParse(value);
  if (!parsed.success) return null;
  const raw = parsed.data;
  const title = cleanText(raw.title);
  if (!title) return null;
  const kind = id.endsWith("M") ? "edition" : "work";
  const identifiers = [...isbns(raw.isbn_10), ...isbns(raw.isbn_13)];
  const authors = (raw.authors ?? []).flatMap((author) => {
    if (typeof author !== "object" || author === null) return [];
    const name = "name" in author ? cleanText(author.name) : null;
    return name ? [name] : [];
  });
  const byStatement = cleanText(raw.by_statement);
  if (!authors.length && byStatement) authors.push(byStatement);
  const language = (raw.languages ?? []).flatMap((item) => {
    if (typeof item === "string") return [item.split("/").at(-1) ?? item];
    if (typeof item === "object" && item !== null && "key" in item && typeof item.key === "string") return [item.key.split("/").at(-1) ?? item.key];
    return [];
  })[0] ?? null;
  return makeBook(id, title, {
    subtitle: cleanText(raw.subtitle), authors, description: plainDescription(raw.description), isbn10: kind === "edition" ? identifiers.find((isbn) => isbn.length === 10) ?? null : null,
    isbn13: kind === "edition" ? identifiers.find((isbn) => isbn.length === 13) ?? null : null, isbnCandidates: identifiers, publisher: kind === "edition" ? textList(raw.publishers, 1)[0] ?? null : null,
    publishedDate: publishedDate(kind === "edition" ? raw.publish_date : raw.first_publish_date), language: kind === "edition" ? language : null, coverUrl: coverUrl(raw.covers?.[0]), genres: textList(raw.subjects, 8),
  }, kind);
}

export type OpenLibraryAdapterOptions = { contactEmail?: string; fetchImpl?: FetchImplementation; timeoutMs?: number; minIntervalMs?: number; sleep?: (ms: number) => Promise<void> };

export function createOpenLibraryAdapter(options: OpenLibraryAdapterOptions = {}) {
  const email = options.contactEmail ?? process.env.OPEN_LIBRARY_CONTACT_EMAIL?.trim();
  const minimum = options.minIntervalMs ?? (email ? 334 : 1000);
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  const cache = createMemoryCache<ProviderSearchResult>(60_000, 100);
  let nextRequestAt = 0;
  async function throttle() {
    const now = Date.now();
    const wait = Math.max(0, nextRequestAt - now);
    nextRequestAt = Math.max(now, nextRequestAt) + minimum;
    if (wait) await sleep(wait);
  }
  async function request(url: URL, signal?: AbortSignal) {
    await throttle();
    return fetchProviderJson(url, provider, { fetchImpl: options.fetchImpl, signal, timeoutMs: options.timeoutMs, headers: { "User-Agent": `MYA/1.0${email ? ` (${email})` : ""}` } });
  }
  async function search(query: string, page = 1, signal?: AbortSignal): Promise<ProviderSearchResult> {
    const key = `${query}|${page}`;
    const cached = cache.get(key);
    if (cached) return cached;
    const url = new URL("https://openlibrary.org/search.json");
    url.search = new URLSearchParams({ q: query, fields: searchFields, limit: "10", page: String(page) }).toString();
    const response = await request(url, signal);
    const parsed = searchSchema.safeParse(response);
    if (!parsed.success) throw new CatalogProviderError("invalid_response", provider);
    const books = (parsed.data.docs ?? []).map(normalizeOpenLibrarySearch).filter((book): book is CatalogBook => Boolean(book));
    const total = parsed.data.numFound ?? parsed.data.num_found;
    const result: ProviderSearchResult = { books, hasMore: total === undefined ? books.length === 10 : total > page * 10, state: "ok" };
    cache.set(key, result);
    return result;
  }
  return {
    search,
    async findByIsbn(isbn: string, signal?: AbortSignal) {
      const result = await search(`isbn:${isbn}`, 1, signal);
      return result.books[0] ?? null;
    },
    async getBook(id: string, signal?: AbortSignal): Promise<CatalogBook | null> {
      const kind = id.endsWith("M") ? "edition" : "work";
      const path = kind === "edition" ? "books" : "works";
      const response = await request(new URL(`https://openlibrary.org/${path}/${id}.json`), signal);
      if (response === null) return null;
      const book = normalizeOpenLibraryDetail(response, id);
      if (!book) throw new CatalogProviderError("invalid_response", provider);
      if (kind === "work" && !book.authors.length) {
        try {
          const result = await search(`key:/works/${id}`, 1, signal);
          const match = result.books.find((item) => item.sources.some((source) => source.externalId === id));
          if (match) return mergeMissing(book, match);
        } catch { /* Missing author data is allowed; never invent it. */ }
      }
      return book;
    },
  };
}

export function openLibraryCover(value: unknown): string | null {
  return safeProviderUrl(value, provider, true);
}
