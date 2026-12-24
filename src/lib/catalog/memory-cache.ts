export function createMemoryCache<T>(ttlMs = 60_000, capacity = 100) {
  const entries = new Map<string, { value: T; expiresAt: number }>();
  return {
    get(key: string): T | undefined {
      const entry = entries.get(key);
      if (!entry) return undefined;
      if (entry.expiresAt <= Date.now()) { entries.delete(key); return undefined; }
      return entry.value;
    },
    set(key: string, value: T) {
      if (entries.size >= capacity) {
        const oldest = entries.keys().next().value;
        if (oldest) entries.delete(oldest);
      }
      entries.set(key, { value, expiresAt: Date.now() + ttlMs });
    },
  };
}
