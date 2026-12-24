import { z } from "zod";
import { genres } from "../../config/brand";
import { catalogFields, type CatalogBook, type CatalogSearchParams } from "./types";

const provider = z.enum(["google_books", "open_library"]);
const state = z.enum(["ok", "not_configured", "unavailable", "rate_limited"]);
const source = z.object({ provider, externalId: z.string().min(1), url: z.string().url(), kind: z.enum(["volume", "work", "edition"]) });
const fieldProvenance = z.object(Object.fromEntries(catalogFields.map((field) => [field, provider.optional()])) as Record<(typeof catalogFields)[number], z.ZodOptional<typeof provider>>);

export const catalogBookSchema = z.object({
  id: z.string().min(1), title: z.string().min(1), subtitle: z.string().nullable(), authors: z.array(z.string()),
  description: z.string().nullable(), isbn10: z.string().nullable(), isbn13: z.string().nullable(), isbnCandidates: z.array(z.string()),
  publisher: z.string().nullable(), publishedDate: z.string().nullable(), language: z.string().nullable(), pageCount: z.number().int().positive().nullable(),
  coverUrl: z.string().url().nullable(), genres: z.array(z.string()), primaryProvider: provider, sources: z.array(source).min(1), provenance: fieldProvenance,
});

export const catalogSearchResponseSchema = z.object({
  query: z.string(), genre: z.string().nullable(), page: z.number().int().positive(), pageSize: z.number().int().positive(),
  google: z.array(catalogBookSchema), openLibrary: z.array(catalogBookSchema),
  providers: z.object({ google_books: state, open_library: state }), hasMore: z.boolean(),
});

export const catalogBookResponseSchema = z.object({ book: catalogBookSchema });

const genreIds = genres.map((genre) => genre.id) as [string, ...string[]];
export const catalogSearchParamsSchema = z.object({
  q: z.string().trim().min(3, "Enter at least 3 characters.").max(500, "Keep your search under 500 characters.").optional(),
  genre: z.enum(genreIds).optional(),
  page: z.coerce.number().int().min(1).max(10).default(1),
}).refine((value) => Boolean(value.q || value.genre), { message: "Enter a search or choose a genre." });

export function parseCatalogSearchParams(params: URLSearchParams): CatalogSearchParams {
  const q = params.get("q")?.trim() || undefined;
  const genre = params.get("genre") || undefined;
  const page = params.get("page") || undefined;
  return catalogSearchParamsSchema.parse({ q, genre, page });
}

export function isCatalogBook(value: unknown): value is CatalogBook {
  return catalogBookSchema.safeParse(value).success;
}
