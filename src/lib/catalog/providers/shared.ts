import { CatalogProviderError } from "../errors";
import type { CatalogProvider } from "../types";

export type FetchImplementation = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

export async function fetchProviderJson(
  url: URL,
  provider: CatalogProvider,
  options: { fetchImpl?: FetchImplementation; signal?: AbortSignal; headers?: HeadersInit; timeoutMs?: number } = {},
): Promise<unknown | null> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 7000);
  const externalAbort = () => controller.abort();
  options.signal?.addEventListener("abort", externalAbort, { once: true });
  if (options.signal?.aborted) controller.abort();
  try {
    const response = await fetchImpl(url, { cache: "no-store", signal: controller.signal, headers: { Accept: "application/json", ...options.headers } });
    if (response.status === 404) return null;
    if (response.status === 429) throw new CatalogProviderError("rate_limited", provider);
    if (!response.ok) throw new CatalogProviderError("unavailable", provider);
    try { return await response.json(); } catch { throw new CatalogProviderError("invalid_response", provider); }
  } catch (error) {
    if (error instanceof CatalogProviderError) throw error;
    if (controller.signal.aborted) throw new CatalogProviderError("timeout", provider);
    throw new CatalogProviderError("unavailable", provider);
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener("abort", externalAbort);
  }
}

export function providerState(error: unknown): "unavailable" | "rate_limited" {
  return error instanceof CatalogProviderError && error.code === "rate_limited" ? "rate_limited" : "unavailable";
}
