import { createHash } from "node:crypto";

type Bucket = { count: number; resetAt: number };

export function createRateLimiter(limit = 60, windowMs = 60_000) {
  const buckets = new Map<string, Bucket>();
  return (key: string, now = Date.now()) => {
    if (buckets.size > 1000) for (const [entry, value] of buckets) if (value.resetAt <= now) buckets.delete(entry);
    const existing = buckets.get(key);
    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, retryAfter: 0 };
    }
    if (existing.count >= limit) return { allowed: false, retryAfter: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)) };
    existing.count += 1;
    return { allowed: true, retryAfter: 0 };
  };
}

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "anonymous";
  return createHash("sha256").update(ip).digest("hex").slice(0, 24);
}

export function catalogLimit(): number {
  const value = Number(process.env.CATALOG_RATE_LIMIT_PER_MINUTE ?? 60);
  return Number.isInteger(value) && value >= 1 && value <= 300 ? value : 60;
}
