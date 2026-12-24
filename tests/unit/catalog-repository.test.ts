import { describe, expect, it, vi } from "vitest";
import { persistCatalogIdentity, sourceProvenance, type IdentityStore } from "../../src/lib/catalog/repository";
import { googleBook } from "../fixtures/catalog";

describe("catalog identity persistence", () => {
  it("stores identifiers and field provenance, never provider metadata", async () => {
    const store: IdentityStore = { findSource: vi.fn(async () => null), upsertBook: vi.fn(async () => "00000000-0000-4000-8000-000000000001"), upsertSource: vi.fn(async () => undefined) };
    const id = await persistCatalogIdentity(googleBook, store);
    expect(id).toBe("00000000-0000-4000-8000-000000000001");
    expect(store.upsertBook).toHaveBeenCalledWith("google_books:test-pride");
    expect(store.upsertSource).toHaveBeenCalledWith(id, googleBook.sources[0], expect.objectContaining({ title: "google_books:test-pride" }));
    expect(JSON.stringify(vi.mocked(store.upsertSource).mock.calls)).not.toContain("Pride and Prejudice");
  });
  it("reuses an existing source without creating a second catalog row", async () => {
    const store: IdentityStore = { findSource: vi.fn(async () => "existing-id"), upsertBook: vi.fn(async () => "new-id"), upsertSource: vi.fn(async () => undefined) };
    expect(await persistCatalogIdentity(googleBook, store)).toBe("existing-id");
    expect(store.upsertBook).not.toHaveBeenCalled();
  });
  it("records field origins without values", () => {
    expect(sourceProvenance(googleBook, googleBook.sources[0]!)).toEqual(expect.objectContaining({ title: "google_books:test-pride", authors: "google_books:test-pride" }));
  });
});
