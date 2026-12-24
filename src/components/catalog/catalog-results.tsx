"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookCard } from "@/components/catalog/book-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { catalogSearchResponseSchema } from "@/lib/catalog/validation";
import type { CatalogSearchResponse } from "@/lib/catalog/types";

function searchHref(query: string | undefined, genre: string | undefined, page: number) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (genre) params.set("genre", genre);
  if (page > 1) params.set("page", String(page));
  return `/search?${params.toString()}`;
}

export function CatalogResults({ query, genre, page }: { query?: string; genre?: string; page: number }) {
  const [data, setData] = useState<CatalogSearchResponse | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [message, setMessage] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (genre) params.set("genre", genre);
    if (page > 1) params.set("page", String(page));
    fetch(`/api/catalog/search?${params.toString()}`, { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(response.status === 429 ? "Too many searches. Please wait a moment and try again." : "The catalog is temporarily unavailable. Please try again.");
        return catalogSearchResponseSchema.parse(payload);
      })
      .then((result) => { setData(result); setStatus("ready"); })
      .catch((error: unknown) => { if (controller.signal.aborted) return; setMessage(error instanceof Error && error.message.startsWith("Too many") ? error.message : "The catalog is temporarily unavailable. Please try again."); setStatus("error"); });
    return () => controller.abort();
  }, [query, genre, page, retry]);

  if (status === "loading") return <div className="catalog-loading" aria-busy="true" aria-live="polite"><span className="sr-only">Searching the catalog</span>{Array.from({ length: 6 }, (_, index) => <div className="skeleton catalog-skeleton" key={index} />)}</div>;
  if (status === "error") return <div role="alert"><EmptyState title="The catalog needs a moment." description={message} icon="compass" action={<button className="catalog-button" type="button" onClick={() => { setStatus("loading"); setRetry((value) => value + 1); }}>Try again <Icon name="arrow" size={17} /></button>} /></div>;
  if (!data) return null;
  const total = data.google.length + data.openLibrary.length;
  return (
    <div className="catalog-results" aria-live="polite">
      {data.providers.google_books === "not_configured" && <p className="catalog-notice"><Icon name="compass" size={18} />Google Books is not configured on this server. Open Library results are shown separately when available.</p>}
      {data.providers.google_books === "unavailable" || data.providers.google_books === "rate_limited" ? <p className="catalog-notice"><Icon name="compass" size={18} />Google Books is temporarily unavailable. Open Library results are shown separately when available.</p> : null}
      {data.providers.open_library === "unavailable" || data.providers.open_library === "rate_limited" ? <p className="catalog-notice"><Icon name="compass" size={18} />Open Library is temporarily unavailable. Google Books results are still shown when available.</p> : null}
      {total === 0 ? <EmptyState title="No books found just yet." description="Try a title, author, ISBN, or a shorter phrase. We never fill empty results with made-up books." icon="search" action={<Link className="catalog-button" href="/discover">Explore genres <Icon name="arrow" size={17} /></Link>} /> : <>
        {data.google.length > 0 && <section className="catalog-group" aria-labelledby="google-results"><div className="catalog-group-heading"><div><p className="eyebrow">PRIMARY CATALOG</p><h2 id="google-results">Google Books search results</h2></div><span>{data.google.length} {data.google.length === 1 ? "result" : "results"}</span></div><div className="book-grid">{data.google.map((book) => <BookCard key={book.id} book={book} />)}</div></section>}
        {data.openLibrary.length > 0 && <section className="catalog-group" aria-labelledby="open-library-results"><div className="catalog-group-heading"><div><p className="eyebrow">SUPPLEMENTARY CATALOG</p><h2 id="open-library-results">Open Library search results</h2></div><span>{data.openLibrary.length} {data.openLibrary.length === 1 ? "result" : "results"}</span></div><div className="book-grid">{data.openLibrary.map((book) => <BookCard key={book.id} book={book} />)}</div></section>}
      </>}
      {(page > 1 || data.hasMore) && <nav className="catalog-pagination" aria-label="Search pagination">{page > 1 ? <Link className="catalog-button" href={searchHref(query, genre, page - 1)}>Previous</Link> : <span />}{data.hasMore && page < 10 ? <Link className="catalog-button" href={searchHref(query, genre, page + 1)}>Next <Icon name="arrow" size={17} /></Link> : <span />}</nav>}
    </div>
  );
}
