import { createClient } from "@supabase/supabase-js";
import type { Database } from "../../types/database";
import { catalogKey } from "./normalize";
import type { CatalogBook, CatalogSource } from "./types";

export type IdentityStore = {
  findSource(source: CatalogSource): Promise<string | null>;
  upsertBook(key: string): Promise<string>;
  upsertSource(bookId: string, source: CatalogSource, provenance: Record<string, string>): Promise<void>;
};

export function sourceProvenance(book: CatalogBook, source: CatalogSource): Record<string, string> {
  return Object.fromEntries(Object.entries(book.provenance).filter(([, provider]) => provider === source.provider).map(([field]) => [field, `${source.provider}:${source.externalId}`]));
}

export async function persistCatalogIdentity(book: CatalogBook, store: IdentityStore): Promise<string> {
  const primary = book.sources.find((source) => source.provider === book.primaryProvider) ?? book.sources[0];
  if (!primary) throw new Error("Catalog source is missing");
  const existing = await Promise.all(book.sources.map(async (source) => ({ source, bookId: await store.findSource(source) })));
  const primaryExisting = existing.find((item) => item.source.provider === primary.provider && item.source.externalId === primary.externalId)?.bookId;
  const bookId = primaryExisting ?? existing.find((item) => item.bookId)?.bookId ?? await store.upsertBook(catalogKey(primary));
  for (const source of book.sources) {
    const known = existing.find((item) => item.source.provider === source.provider && item.source.externalId === source.externalId)?.bookId;
    if (known && known !== bookId) continue;
    await store.upsertSource(bookId, source, sourceProvenance(book, source));
  }
  return bookId;
}

export function getCatalogIdentityStore(): IdentityStore | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  try { new URL(url); } catch { return null; }
  const client = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  return {
    async findSource(source) {
      const { data, error } = await client.from("book_sources").select("book_id").eq("provider", source.provider).eq("external_id", source.externalId).maybeSingle();
      if (error) throw error;
      return data?.book_id ?? null;
    },
    async upsertBook(key) {
      const { data, error } = await client.from("books").upsert({ catalog_key: key }, { onConflict: "catalog_key" }).select("id").single();
      if (error || !data) throw error ?? new Error("Catalog identity could not be written");
      return data.id;
    },
    async upsertSource(bookId, source, provenance) {
      const { error } = await client.from("book_sources").upsert({ book_id: bookId, provider: source.provider, external_id: source.externalId, external_url: source.url, kind: source.kind, field_provenance: provenance, fetched_at: new Date().toISOString(), expires_at: null }, { onConflict: "provider,external_id" });
      if (error) throw error;
    },
  };
}

export async function persistBookIfConfigured(book: CatalogBook) {
  const store = getCatalogIdentityStore();
  if (!store) return null;
  try { return await persistCatalogIdentity(book, store); } catch { return null; }
}
