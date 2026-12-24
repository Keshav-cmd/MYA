export type CatalogProvider = "google_books" | "open_library";
export type ProviderState = "ok" | "not_configured" | "unavailable" | "rate_limited";

export const catalogFields = [
  "title", "subtitle", "authors", "description", "isbn10", "isbn13", "publisher",
  "publishedDate", "language", "pageCount", "coverUrl", "genres",
] as const;

export type CatalogField = (typeof catalogFields)[number];
export type CatalogSource = {
  provider: CatalogProvider;
  externalId: string;
  url: string;
  kind: "volume" | "work" | "edition";
};

export type CatalogBook = {
  id: string;
  title: string;
  subtitle: string | null;
  authors: string[];
  description: string | null;
  isbn10: string | null;
  isbn13: string | null;
  isbnCandidates: string[];
  publisher: string | null;
  publishedDate: string | null;
  language: string | null;
  pageCount: number | null;
  coverUrl: string | null;
  genres: string[];
  primaryProvider: CatalogProvider;
  sources: CatalogSource[];
  provenance: Partial<Record<CatalogField, CatalogProvider>>;
};

export type ProviderSearchResult = {
  books: CatalogBook[];
  hasMore: boolean;
  state: ProviderState;
};

export type CatalogSearchParams = { q?: string; genre?: string; page: number };
export type CatalogSearchResponse = {
  query: string;
  genre: string | null;
  page: number;
  pageSize: number;
  google: CatalogBook[];
  openLibrary: CatalogBook[];
  providers: Record<CatalogProvider, ProviderState>;
  hasMore: boolean;
};

export type CatalogBookResponse = { book: CatalogBook };

export const providerNames: Record<CatalogProvider, string> = {
  google_books: "Google Books",
  open_library: "Open Library",
};
