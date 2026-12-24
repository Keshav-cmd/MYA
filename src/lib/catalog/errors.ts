export type CatalogErrorCode = "not_configured" | "timeout" | "rate_limited" | "unavailable" | "invalid_response" | "not_found";

export class CatalogProviderError extends Error {
  constructor(public readonly code: CatalogErrorCode, public readonly provider: "google_books" | "open_library") {
    super(code);
    this.name = "CatalogProviderError";
  }
}

export function providerErrorCode(error: unknown): CatalogErrorCode {
  return error instanceof CatalogProviderError ? error.code : "unavailable";
}
