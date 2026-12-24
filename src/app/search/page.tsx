import Link from "next/link";
import { CatalogResults } from "@/components/catalog/catalog-results";
import { DiscoverySearch } from "@/components/discovery-search";
import { Header } from "@/components/layout/header";
import { Brand } from "@/components/ui/brand";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { brand } from "@/config/brand";
import { catalogGenreName } from "@/config/catalog";
import { catalogSearchParamsSchema } from "@/lib/catalog/validation";

export const metadata = { title: "Search | MYA", description: "Search real books by title, author, ISBN, or genre." };

function first(value: string | string[] | undefined) { return Array.isArray(value) ? value[0] : value; }

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const q = first(raw.q)?.trim() || undefined;
  const genre = first(raw.genre) || undefined;
  const page = first(raw.page) || undefined;
  const parsed = catalogSearchParamsSchema.safeParse({ q, genre, page });
  const hasInput = Boolean(q || genre);
  const heading = q ? `Results for “${q}”` : catalogGenreName(genre) ? `${catalogGenreName(genre)} books` : "Search the catalog.";
  return <><a className="skip-link" href="#main-content">Skip to content</a><Header /><main id="main-content" className="catalog-page section-shell"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/discover">Discover</Link><Icon name="arrow" size={14} /><span>Search</span></nav><div className="catalog-page-heading"><p className="eyebrow"><span />THE CATALOG</p><h1>{heading}</h1><p>Real books from Google Books, with Open Library as a separate supplementary source.</p></div><DiscoverySearch key={q ?? ""} initialQuery={q ?? ""} showExamples={false} id="catalog-query" />{!hasInput ? <EmptyState title="A good book starts with a little curiosity." description="Enter a title, author, ISBN, or a few keywords above—or choose a genre to begin." icon="search" action={<Link className="catalog-button" href="/discover">Explore genres <Icon name="arrow" size={17} /></Link>} /> : parsed.success ? <CatalogResults key={`${q ?? ""}|${genre ?? ""}|${parsed.data.page}`} query={parsed.data.q} genre={parsed.data.genre} page={parsed.data.page} /> : <div role="alert"><EmptyState title="Let’s try that again." description={parsed.error.issues[0]?.message ?? "Enter a search or choose a genre."} icon="compass" /></div>}</main><footer className="site-footer"><div className="section-shell footer-inner"><Brand compact /><p>{brand.tagline}</p><span>Made for curious minds. © 2026 MYA</span></div></footer></>;
}
