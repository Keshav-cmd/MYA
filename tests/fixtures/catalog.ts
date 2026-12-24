import type { CatalogBook, CatalogSearchResponse } from "../../src/lib/catalog/types";

export const googleBook: CatalogBook = {
  id: "google-test-pride", title: "Pride and Prejudice", subtitle: null, authors: ["Jane Austen"], description: "A novel of manners and marriage.",
  isbn10: "0141439513", isbn13: "9780141439518", isbnCandidates: ["0141439513", "9780141439518"], publisher: "Penguin Classics", publishedDate: "2003", language: "en", pageCount: 480,
  coverUrl: null, genres: ["Fiction"], primaryProvider: "google_books", sources: [{ provider: "google_books", externalId: "test-pride", url: "https://books.google.com/books?id=test-pride", kind: "volume" }],
  provenance: { title: "google_books", authors: "google_books", description: "google_books", isbn10: "google_books", isbn13: "google_books", publisher: "google_books", publishedDate: "google_books", language: "google_books", pageCount: "google_books", genres: "google_books" },
};

export const openLibraryBook: CatalogBook = {
  id: "openlibrary-OL27448W", title: "The Lord of the Rings", subtitle: null, authors: ["J. R. R. Tolkien"], description: null,
  isbn10: null, isbn13: null, isbnCandidates: [], publisher: null, publishedDate: "1954", language: "eng", pageCount: null,
  coverUrl: null, genres: ["Fantasy"], primaryProvider: "open_library", sources: [{ provider: "open_library", externalId: "OL27448W", url: "https://openlibrary.org/works/OL27448W", kind: "work" }],
  provenance: { title: "open_library", authors: "open_library", publishedDate: "open_library", language: "open_library", genres: "open_library" },
};

export function searchResponse(overrides: Partial<CatalogSearchResponse> = {}): CatalogSearchResponse {
  return { query: "pride", genre: null, page: 1, pageSize: 10, google: [googleBook], openLibrary: [openLibraryBook], providers: { google_books: "ok", open_library: "ok" }, hasMore: false, ...overrides };
}
