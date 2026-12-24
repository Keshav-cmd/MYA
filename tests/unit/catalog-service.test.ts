import { describe, expect, it } from "vitest";
import { getCatalogBook, searchCatalog, type CatalogAdapters } from "../../src/lib/catalog/service";
import { googleBook, openLibraryBook } from "../fixtures/catalog";

function adapters(overrides: Partial<CatalogAdapters> = {}): CatalogAdapters {
  return {
    google: { search: async () => ({ books: [googleBook], hasMore: false, state: "ok" }), getBook: async () => googleBook },
    openLibrary: { search: async () => ({ books: [openLibraryBook], hasMore: false, state: "ok" }), getBook: async () => openLibraryBook, findByIsbn: async () => null },
    ...overrides,
  };
}

describe("catalog service", () => {
  it("preserves Google order and keeps Open Library results separate", async () => {
    const second = { ...googleBook, id: "google-second", title: "Second result", authors: ["Another author"], isbnCandidates: [] };
    const result = await searchCatalog({ q: "fiction", page: 1 }, adapters({ google: { search: async () => ({ books: [googleBook, second], hasMore: false, state: "ok" }), getBook: async () => null } }));
    expect(result.google.map((book) => book.id)).toEqual([googleBook.id, second.id]);
    expect(result.openLibrary.map((book) => book.id)).toEqual([openLibraryBook.id]);
  });
  it("suppresses an Open Library duplicate while retaining its provenance", async () => {
    const duplicate = { ...openLibraryBook, title: googleBook.title, authors: googleBook.authors, isbnCandidates: googleBook.isbnCandidates };
    const result = await searchCatalog({ q: "pride", page: 1 }, adapters({ openLibrary: { search: async () => ({ books: [duplicate], hasMore: false, state: "ok" }), getBook: async () => null } }));
    expect(result.openLibrary).toHaveLength(0);
    expect(result.google[0]?.sources).toHaveLength(2);
  });
  it("labels fallback when Google is not configured", async () => {
    const result = await searchCatalog({ q: "fiction", page: 1 }, adapters({ google: { search: async () => ({ books: [], hasMore: false, state: "not_configured" }), getBook: async () => null } }));
    expect(result.providers.google_books).toBe("not_configured");
    expect(result.openLibrary).toHaveLength(1);
  });
  it("fills missing detail fields from Open Library without overwriting Google", async () => {
    const primary = { ...googleBook, description: null };
    const supplement = { ...openLibraryBook, title: primary.title, authors: primary.authors, isbnCandidates: primary.isbnCandidates, description: "Supplementary text" };
    const result = await getCatalogBook(primary.id, adapters({ google: { search: async () => ({ books: [], hasMore: false, state: "ok" }), getBook: async () => primary }, openLibrary: { search: async () => ({ books: [], hasMore: false, state: "ok" }), getBook: async () => null, findByIsbn: async () => supplement } }));
    expect(result?.description).toBe("Supplementary text");
    expect(result?.provenance.description).toBe("open_library");
    expect(result?.publisher).toBe(primary.publisher);
  });
  it("rejects unsafe route IDs", async () => {
    expect(await getCatalogBook("../../bad", adapters())).toBeNull();
  });
});
