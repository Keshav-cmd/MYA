import { describe, expect, it } from "vitest";
import { catalogSearchParamsSchema, parseCatalogSearchParams } from "../../src/lib/catalog/validation";

describe("catalog request validation", () => {
  it("accepts title, genre, and bounded pagination", () => {
    expect(parseCatalogSearchParams(new URLSearchParams("q=pride&page=2"))).toEqual({ q: "pride", genre: undefined, page: 2 });
    expect(catalogSearchParamsSchema.parse({ genre: "fiction" })).toEqual({ genre: "fiction", page: 1 });
  });
  it("rejects empty, oversized, and unknown inputs", () => {
    expect(catalogSearchParamsSchema.safeParse({ q: "ab" }).success).toBe(false);
    expect(catalogSearchParamsSchema.safeParse({ q: "a".repeat(501) }).success).toBe(false);
    expect(catalogSearchParamsSchema.safeParse({ genre: "unknown" }).success).toBe(false);
    expect(catalogSearchParamsSchema.safeParse({ q: "fiction", page: 11 }).success).toBe(false);
  });
});
