"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookCover } from "@/components/catalog/book-cover";
import { ProviderAttribution } from "@/components/catalog/provider-attribution";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { catalogBookResponseSchema } from "@/lib/catalog/validation";
import { providerNames, type CatalogBook } from "@/lib/catalog/types";

const fieldLabels: Record<string, string> = { title: "Title", subtitle: "Subtitle", authors: "Authors", description: "Description", isbn10: "ISBN-10", isbn13: "ISBN-13", publisher: "Publisher", publishedDate: "Publication date", language: "Language", pageCount: "Pages", coverUrl: "Cover", genres: "Genres" };

export function BookDetails({ id }: { id: string }) {
  const [book, setBook] = useState<CatalogBook | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/catalog/book/${encodeURIComponent(id)}`, { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (response.status === 404) return null;
        if (!response.ok) throw new Error("unavailable");
        return catalogBookResponseSchema.parse(await response.json()).book;
      })
      .then((result) => { setBook(result); setStatus(result ? "ready" : "missing"); })
      .catch(() => { if (!controller.signal.aborted) setStatus("error"); });
    return () => controller.abort();
  }, [id, retry]);

  if (status === "loading") return <div className="book-detail-loading" aria-busy="true"><span className="sr-only">Loading book details</span><div className="skeleton" /><div><div className="skeleton" /><div className="skeleton" /><div className="skeleton" /></div></div>;
  if (status === "missing") return <EmptyState title="This book isn’t in the catalog." description="It may have been removed by the provider, or the link may be incomplete." icon="book" action={<Link className="catalog-button" href="/discover">Back to discovery <Icon name="arrow" size={17} /></Link>} />;
  if (status === "error") return <div role="alert"><EmptyState title="Book details are unavailable." description="The provider could not be reached, or its server key is not configured. Please try again." icon="compass" action={<button className="catalog-button" type="button" onClick={() => { setStatus("loading"); setRetry((value) => value + 1); }}>Try again <Icon name="arrow" size={17} /></button>} /></div>;
  if (!book) return null;
  const primarySource = book.sources.find((source) => source.provider === book.primaryProvider) ?? book.sources[0];
  return (
    <article className="book-detail">
      <div className="book-detail-grid"><div className="book-detail-cover"><BookCover url={book.coverUrl} title={book.title} author={book.authors[0]} large /></div><div className="book-detail-copy"><p className="eyebrow">{providerNames[book.primaryProvider]} CATALOG</p><h1>{book.title}</h1>{book.subtitle && <p className="book-subtitle">{book.subtitle}</p>}<p className="book-detail-authors">{book.authors.length ? book.authors.join(", ") : "Author not provided"}</p>{book.genres.length > 0 && <div className="book-tags">{book.genres.slice(0, 6).map((genre) => <span key={genre}>{genre}</span>)}</div>}<div className="book-source-links">{primarySource && <a className="catalog-button" href={primarySource.url} target="_blank" rel="noreferrer">View on {providerNames[book.primaryProvider]} <Icon name="arrow" size={17} /></a>}{book.primaryProvider === "google_books" && <ProviderAttribution />}</div></div></div>
      <section className="book-description" aria-labelledby="book-description"><h2 id="book-description">About this book</h2>{book.description ? <p>{book.description}</p> : <p className="muted">No description was provided by the catalog.</p>}</section>
      <section className="book-metadata" aria-labelledby="book-metadata"><h2 id="book-metadata">Catalog details</h2>{book.primaryProvider === "open_library" && primarySource?.kind === "work" && <p className="muted">Open Library reports work-level metadata here; edition-specific details may vary.</p>}<dl>{book.publisher && <div><dt>Publisher</dt><dd>{book.publisher}</dd></div>}{book.publishedDate && <div><dt>Published</dt><dd>{book.publishedDate}</dd></div>}{book.language && <div><dt>Language</dt><dd>{book.language}</dd></div>}{book.pageCount && <div><dt>Pages</dt><dd>{book.pageCount}</dd></div>}{book.isbn13 && <div><dt>ISBN-13</dt><dd>{book.isbn13}</dd></div>}{book.isbn10 && <div><dt>ISBN-10</dt><dd>{book.isbn10}</dd></div>}</dl>{!book.publisher && !book.publishedDate && !book.language && !book.pageCount && !book.isbn13 && !book.isbn10 && <p className="muted">The provider did not supply additional metadata.</p>}</section>
      <details className="book-provenance"><summary>Catalog sources & field provenance <Icon name="chevron" size={17} /></summary><div><p>MYA keeps provider identifiers and field origins. Missing data is never invented.</p><ul>{book.sources.map((source) => <li key={`${source.provider}:${source.externalId}`}><a href={source.url} target="_blank" rel="noreferrer">{providerNames[source.provider]} · {source.kind} {source.externalId}</a></li>)}</ul><div className="provenance-fields">{Object.entries(book.provenance).map(([field, provider]) => <span key={field}>{fieldLabels[field] ?? field}: {providerNames[provider]}</span>)}</div></div></details>
    </article>
  );
}
