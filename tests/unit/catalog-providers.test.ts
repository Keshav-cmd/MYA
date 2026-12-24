import { describe, expect, it, vi } from "vitest";
import { createGoogleAdapter, normalizeGoogleVolume } from "../../src/lib/catalog/providers/google";
import { createOpenLibraryAdapter, normalizeOpenLibrarySearch } from "../../src/lib/catalog/providers/open-library";
import { CatalogProviderError } from "../../src/lib/catalog/errors";
import type { FetchImplementation } from "../../src/lib/catalog/providers/shared";

const googleRaw = { id: "abc123", volumeInfo: { title: "A real title", authors: ["A real author"], industryIdentifiers: [{ type: "ISBN_13", identifier: "9780141439518" }], imageLinks: { thumbnail: "http://books.google.com/books/content?id=abc123" }, publishedDate: "2003-02" } };

describe("catalog providers", () => {
  it("keeps Google calls server-side, preserves order, and handles missing fields", async () => {
    const fetchImpl = vi.fn<FetchImplementation>(async () => new Response(JSON.stringify({ totalItems: 2, items: [googleRaw, { id: "second", volumeInfo: { title: "Second" } }] }), { status: 200 }));
    const adapter = createGoogleAdapter({ key: "test-key", fetchImpl });
    const result = await adapter.search("fiction", 2);
    const request = fetchImpl.mock.calls[0]?.[0] as URL;
    expect(request.searchParams.get("key")).toBe("test-key");
    expect(request.searchParams.get("startIndex")).toBe("10");
    expect(request.searchParams.get("printType")).toBe("books");
    expect(result.books.map((book) => book.id)).toEqual(["google-abc123", "google-second"]);
    expect(result.books[0]?.coverUrl).toBe("https://books.google.com/books/content?id=abc123");
    expect(result.books[1]?.authors).toEqual([]);
  });
  it("does not call Google without a key", async () => {
    const fetchImpl = vi.fn();
    const result = await createGoogleAdapter({ key: "", fetchImpl }).search("fiction");
    expect(result.state).toBe("not_configured");
    expect(fetchImpl).not.toHaveBeenCalled();
  });
  it("maps provider quota errors without exposing response bodies", async () => {
    const fetchImpl = vi.fn(async () => new Response("private provider detail", { status: 429 }));
    await expect(createGoogleAdapter({ key: "test-key", fetchImpl }).search("fiction")).rejects.toMatchObject({ code: "rate_limited" });
  });
  it("normalizes Open Library work IDs and uses direct cover URLs", () => {
    const book = normalizeOpenLibrarySearch({ key: "/works/OL27448W", title: "The Lord of the Rings", author_name: ["J. R. R. Tolkien"], cover_i: 123, first_publish_year: 1954 });
    expect(book?.id).toBe("openlibrary-OL27448W");
    expect(book?.coverUrl).toBe("https://covers.openlibrary.org/b/id/123-L.jpg?default=false");
    expect(book?.publishedDate).toBe("1954");
    const editionMetadata = normalizeOpenLibrarySearch({ key: "/works/OL27448W", title: "The Lord of the Rings", isbn: ["9780141439518"], publisher: ["An edition publisher"], language: ["eng"] });
    expect(editionMetadata?.isbn13).toBeNull();
    expect(editionMetadata?.publisher).toBeNull();
    expect(editionMetadata?.isbnCandidates).toEqual(["9780141439518"]);
  });
  it("identifies Open Library requests and caches repeated searches briefly", async () => {
    const fetchImpl = vi.fn<FetchImplementation>(async () => new Response(JSON.stringify({ numFound: 1, docs: [{ key: "/works/OL27448W", title: "The Lord of the Rings" }] }), { status: 200 }));
    const adapter = createOpenLibraryAdapter({ contactEmail: "contact@example.invalid", fetchImpl, minIntervalMs: 0 });
    await adapter.search("fiction");
    await adapter.search("fiction");
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(fetchImpl.mock.calls[0]?.[1]?.headers).toMatchObject({ "User-Agent": "MYA/1.0 (contact@example.invalid)" });
  });
  it("does not invent a title for malformed provider records", () => {
    expect(normalizeGoogleVolume({ id: "abc", volumeInfo: {} })).toBeNull();
    expect(normalizeOpenLibrarySearch({ key: "/works/OL1W" })).toBeNull();
  });
  it("maps missing detail to null", async () => {
    const fetchImpl = vi.fn(async () => new Response(null, { status: 404 }));
    expect(await createGoogleAdapter({ key: "test-key", fetchImpl }).getBook("missing")).toBeNull();
    await expect(createGoogleAdapter({ key: "test-key", fetchImpl: async () => { throw new CatalogProviderError("unavailable", "google_books"); } }).getBook("bad")).rejects.toMatchObject({ code: "unavailable" });
  });
});
