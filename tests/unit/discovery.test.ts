import { describe, expect, it } from "vitest";
import { discoveryQuerySchema } from "../../src/lib/validation/discovery";
import { exampleQueries } from "../../src/config/brand";

describe("discovery query validation", () => {
  it("trims valid input", () => {
    expect(discoveryQuerySchema.parse("  rainy evening novels  ")).toBe("rainy evening novels");
  });

  it("accepts every homepage example", () => {
    for (const query of exampleQueries) expect(discoveryQuerySchema.safeParse(query).success).toBe(true);
  });

  it("rejects blank and too-short input", () => {
    expect(discoveryQuerySchema.safeParse("  ").success).toBe(false);
    expect(discoveryQuerySchema.safeParse("ab").success).toBe(false);
  });

  it("rejects input longer than 500 characters", () => {
    expect(discoveryQuerySchema.safeParse("a".repeat(501)).success).toBe(false);
  });
});
