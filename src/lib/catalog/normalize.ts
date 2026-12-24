import { catalogFields, type CatalogBook, type CatalogField, type CatalogProvider, type CatalogSource } from "./types";

export function cleanText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value.replace(/\s+/g, " ").trim();
  return text || null;
}

export function textList(value: unknown, limit = 20): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map(cleanText).filter((item): item is string => Boolean(item)))].slice(0, limit);
}

export function plainDescription(value: unknown): string | null {
  if (typeof value === "object" && value !== null && "value" in value) value = value.value;
  if (typeof value !== "string") return null;
  const text = value
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?\s*>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6])\s*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;|&#34;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return text || null;
}

export function normalizeIsbn(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const isbn = value.replace(/[\s-]/g, "").toUpperCase();
  if (/^\d{9}[\dX]$/.test(isbn)) {
    const sum = [...isbn].reduce((total, char, index) => total + (char === "X" ? 10 : Number(char)) * (10 - index), 0);
    return sum % 11 === 0 ? isbn : null;
  }
  if (/^\d{13}$/.test(isbn)) {
    const sum = [...isbn].reduce((total, char, index) => total + Number(char) * (index % 2 === 0 ? 1 : 3), 0);
    return sum % 10 === 0 ? isbn : null;
  }
  return null;
}

export function isbn13From10(isbn: string | null): string | null {
  if (!isbn || isbn.length !== 10) return null;
  const base = `978${isbn.slice(0, 9)}`;
  const sum = [...base].reduce((total, char, index) => total + Number(char) * (index % 2 === 0 ? 1 : 3), 0);
  return `${base}${(10 - (sum % 10)) % 10}`;
}

export function isbnIdentity(book: Pick<CatalogBook, "isbn10" | "isbn13" | "isbnCandidates">): string[] {
  const values = [book.isbn13, isbn13From10(book.isbn10), ...book.isbnCandidates];
  return [...new Set(values.filter((value): value is string => Boolean(value)).map((value) => value.length === 10 ? isbn13From10(value) ?? value : value))];
}

export function publishedDate(value: unknown): string | null {
  if (typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 9999) return String(value);
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text && text.length <= 40 ? text : null;
}

export function positiveInteger(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value > 0 ? value : null;
}

const googleHosts = new Set(["books.google.com", "books.googleusercontent.com", "www.google.com"]);
const openLibraryHosts = new Set(["openlibrary.org", "www.openlibrary.org", "covers.openlibrary.org"]);

export function safeProviderUrl(value: unknown, provider: CatalogProvider, cover = false): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    const hosts = provider === "google_books" ? googleHosts : openLibraryHosts;
    if (!hosts.has(url.hostname)) return null;
    if (provider === "google_books" && cover && url.hostname === "www.google.com") return null;
    if (provider === "open_library" && cover && url.hostname !== "covers.openlibrary.org") return null;
    url.protocol = "https:";
    return url.toString();
  } catch {
    return null;
  }
}

export function sourceUrl(provider: CatalogProvider, id: string, kind: CatalogSource["kind"]): string {
  if (provider === "google_books") return `https://books.google.com/books?id=${encodeURIComponent(id)}`;
  return kind === "edition" ? `https://openlibrary.org/books/${id}` : `https://openlibrary.org/works/${id}`;
}

export function routeId(provider: CatalogProvider, externalId: string): string {
  return `${provider === "google_books" ? "google" : "openlibrary"}-${externalId}`;
}

export function parseRouteId(value: string): { provider: CatalogProvider; externalId: string; kind: CatalogSource["kind"] } | null {
  const google = /^google-([A-Za-z0-9_-]{1,80})$/.exec(value);
  if (google?.[1]) return { provider: "google_books", externalId: google[1], kind: "volume" };
  const open = /^openlibrary-(OL\d+[WM])$/.exec(value);
  if (open?.[1]) return { provider: "open_library", externalId: open[1], kind: open[1].endsWith("M") ? "edition" : "work" };
  return null;
}

export function catalogKey(source: CatalogSource): string {
  return `${source.provider}:${source.externalId}`;
}

function matchText(value: string): string {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/g, " ");
}

export function titleAuthorKey(book: Pick<CatalogBook, "title" | "authors">): string | null {
  const title = matchText(book.title);
  const author = matchText(book.authors[0] ?? "");
  return title && author ? `${title}|${author}` : null;
}

function titleMatches(a: string, b: string): boolean {
  if (a === b) return true;
  return Math.min(a.length, b.length) >= 8 && (a.startsWith(`${b} `) || b.startsWith(`${a} `));
}

export function sameWork(a: CatalogBook, b: CatalogBook): boolean {
  const aIsbns = new Set(isbnIdentity(a));
  if (isbnIdentity(b).some((isbn) => aIsbns.has(isbn))) return true;
  const aAuthor = matchText(a.authors[0] ?? "");
  const bAuthor = matchText(b.authors[0] ?? "");
  return Boolean(aAuthor && aAuthor === bAuthor && titleMatches(matchText(a.title), matchText(b.title)));
}

export function dedupeWorks(books: CatalogBook[]): CatalogBook[] {
  const result: CatalogBook[] = [];
  for (const book of books) {
    const index = result.findIndex((item) => item.id === book.id || sameWork(item, book));
    if (index < 0) result.push(book);
    else if (result[index]) result[index] = mergeMissing(result[index], book);
  }
  return result;
}

export function addSource(book: CatalogBook, source: CatalogSource): CatalogBook {
  if (book.sources.some((item) => item.provider === source.provider && item.externalId === source.externalId)) return book;
  return { ...book, sources: [...book.sources, source] };
}

function missing(value: unknown): boolean {
  return value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
}

export function mergeMissing(primary: CatalogBook, supplement: CatalogBook): CatalogBook {
  const merged = { ...primary, authors: [...primary.authors], genres: [...primary.genres], isbnCandidates: [...primary.isbnCandidates], sources: [...primary.sources], provenance: { ...primary.provenance } };
  for (const field of catalogFields) {
    const value = supplement[field];
    if (missing(merged[field]) && !missing(value)) {
      Object.assign(merged, { [field]: value });
      merged.provenance[field] = supplement.provenance[field] ?? supplement.primaryProvider;
    }
  }
  merged.isbnCandidates = [...new Set([...primary.isbnCandidates, ...supplement.isbnCandidates])].slice(0, 20);
  for (const source of supplement.sources) {
    if (!merged.sources.some((item) => item.provider === source.provider && item.externalId === source.externalId)) merged.sources.push(source);
  }
  return merged;
}

export function provenanceFor(book: CatalogBook, provider: CatalogProvider): Partial<Record<CatalogField, CatalogProvider>> {
  const result: Partial<Record<CatalogField, CatalogProvider>> = {};
  for (const field of catalogFields) if (!missing(book[field])) result[field] = provider;
  return result;
}
