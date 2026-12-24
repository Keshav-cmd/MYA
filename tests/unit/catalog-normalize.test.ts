import { describe, expect, it } from "vitest";
import { dedupeWorks, isbn13From10, mergeMissing, normalizeIsbn, parseRouteId, plainDescription, safeProviderUrl, sameWork } from "../../src/lib/catalog/normalize";
import { googleBook, openLibraryBook } from "../fixtures/catalog";

describe("catalog normalization", () => {
  it("validates and normalizes ISBNs without inventing identifiers", () => {
    expect(normalizeIsbn("0-141-43951-3")).toBe("0141439513");
    expect(normalizeIsbn("9780141439518")).toBe("9780141439518");
    expect(normalizeIsbn("9780141439519")).toBeNull();
    expect(isbn13From10("0141439513")).toBe("9780141439518");
  });
  it("only accepts known provider URLs and upgrades HTTP to HTTPS", () => {
    expect(safeProviderUrl("http://books.google.com/books?id=abc", "google_books")).toBe("https://books.google.com/books?id=abc");
    expect(safeProviderUrl("javascript:alert(1)", "google_books")).toBeNull();
    expect(safeProviderUrl("https://evil.example/cover.jpg", "open_library", true)).toBeNull();
  });
  it("renders provider descriptions as plain text without executing markup", () => {
    expect(plainDescription("<p>Hello &amp; goodbye.</p><script>alert(1)</script>")).toBe("Hello & goodbye.");
  });
  it("uses stable route IDs and rejects arbitrary paths", () => {
    expect(parseRouteId("google-test-pride")).toEqual({ provider: "google_books", externalId: "test-pride", kind: "volume" });
    expect(parseRouteId("openlibrary-OL27448W")).toEqual({ provider: "open_library", externalId: "OL27448W", kind: "work" });
    expect(parseRouteId("../../etc/passwd")).toBeNull();
  });
  it("groups works and editions internally without changing the first result", () => {
    const edition = { ...googleBook, id: "google-edition", title: "Pride and Prejudice: A Novel", isbnCandidates: [] };
    expect(dedupeWorks([googleBook, edition])).toHaveLength(1);
    expect(dedupeWorks([googleBook, edition])[0]?.id).toBe(googleBook.id);
  });
  it("matches works by ISBN or title and author without replacing primary fields", () => {
    const supplement = { ...openLibraryBook, title: "Pride and Prejudice", authors: ["Jane Austen"], isbnCandidates: ["9780141439518"] };
    expect(sameWork(googleBook, supplement)).toBe(true);
    const merged = mergeMissing({ ...googleBook, description: null }, { ...supplement, description: "Supplementary description" });
    expect(merged.title).toBe("Pride and Prejudice");
    expect(merged.description).toBe("Supplementary description");
    expect(merged.provenance.description).toBe("open_library");
    expect(merged.sources).toHaveLength(2);
  });
});
