import { describe, expect, it } from "vitest";
import { brand, genres, exampleQueries } from "../../src/config/brand";
import { rankingWeights, recommendationLimits } from "../../src/config/recommendations";

describe("MYA configuration", () => {
  it("keeps the requested brand identity", () => {
    expect(brand.name).toBe("MYA");
    expect(brand.tagline).toBe("Find your next world.");
    expect(brand.handle).toBe("@mya.library");
    expect(brand.instagramUrl).toBe("https://www.instagram.com/mya.library/");
    expect(brand.founder).toBe("Keshav Jha");
  });

  it("uses unique genres and four example queries", () => {
    expect(new Set(genres.map((genre) => genre.id)).size).toBe(genres.length);
    expect(exampleQueries).toHaveLength(4);
  });

  it("keeps ranking weights at 100 percent", () => {
    expect(Object.values(rankingWeights).reduce((sum, weight) => sum + weight, 0)).toBeCloseTo(1);
    expect(recommendationLimits.maximum).toBe(10);
  });
});
