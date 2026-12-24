import { describe, expect, it } from "vitest";
import { clientKey, createRateLimiter } from "../../src/lib/catalog/rate-limit";

describe("catalog rate limiting", () => {
  it("limits a hashed client key and resets after the window", () => {
    const limit = createRateLimiter(2, 1000);
    expect(limit("hashed", 1000)).toEqual({ allowed: true, retryAfter: 0 });
    expect(limit("hashed", 1100)).toEqual({ allowed: true, retryAfter: 0 });
    expect(limit("hashed", 1200)).toEqual({ allowed: false, retryAfter: 1 });
    expect(limit("hashed", 2100)).toEqual({ allowed: true, retryAfter: 0 });
  });
  it("does not expose raw IP addresses", () => {
    const key = clientKey(new Request("https://example.test", { headers: { "x-forwarded-for": "192.0.2.1, 10.0.0.1" } }));
    expect(key).not.toContain("192.0.2.1");
    expect(key).toHaveLength(24);
  });
});
