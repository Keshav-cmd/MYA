import Link from "next/link";
import { notFound } from "next/navigation";
import { BookDetails } from "@/components/catalog/book-details";
import { Header } from "@/components/layout/header";
import { Brand } from "@/components/ui/brand";
import { Icon } from "@/components/ui/icon";
import { brand } from "@/config/brand";
import { parseRouteId } from "@/lib/catalog/normalize";

export const metadata = { title: "Book details | MYA", description: "Book metadata and provenance from the MYA catalog." };

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!parseRouteId(id)) notFound();
  return <><a className="skip-link" href="#main-content">Skip to content</a><Header /><main id="main-content" className="catalog-page section-shell"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/discover">Discover</Link><Icon name="arrow" size={14} /><Link href="/search">Search</Link><Icon name="arrow" size={14} /><span>Book</span></nav><BookDetails key={id} id={id} /></main><footer className="site-footer"><div className="section-shell footer-inner"><Brand compact /><p>{brand.tagline}</p><span>Made for curious minds. © 2026 MYA</span></div></footer></>;
}
