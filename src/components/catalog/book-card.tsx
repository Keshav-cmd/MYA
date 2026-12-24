import Link from "next/link";
import { BookCover } from "@/components/catalog/book-cover";
import { Icon } from "@/components/ui/icon";
import { providerNames, type CatalogBook } from "@/lib/catalog/types";

export function BookCard({ book }: { book: CatalogBook }) {
  const source = book.sources.find((item) => item.provider === book.primaryProvider) ?? book.sources[0];
  return (
    <article className="book-card">
      <Link href={`/book/${book.id}`} className="book-card-cover" aria-label={`View ${book.title}`}><BookCover url={book.coverUrl} title={book.title} author={book.authors[0]} /></Link>
      <div className="book-card-copy">
        <p className="book-card-provider">{providerNames[book.primaryProvider]}</p>
        <h3><Link href={`/book/${book.id}`}>{book.title}</Link></h3>
        <p className="book-card-author">{book.authors.length ? book.authors.join(", ") : "Author not provided"}</p>
        {book.publishedDate && <p className="book-card-year">{book.publishedDate}</p>}
        {source && <a className="provider-link" href={source.url} target="_blank" rel="noreferrer">View on {providerNames[book.primaryProvider]} <Icon name="arrow" size={15} /></a>}
      </div>
    </article>
  );
}
