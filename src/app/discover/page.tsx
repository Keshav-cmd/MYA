import Link from "next/link";
import { DiscoverySearch } from "@/components/discovery-search";
import { Header } from "@/components/layout/header";
import { Brand } from "@/components/ui/brand";
import { Icon } from "@/components/ui/icon";
import { brand, genres } from "@/config/brand";

export const metadata = { title: "Discover | MYA", description: "Browse books by genre or search the catalog by title, author, or ISBN." };

export default function DiscoverPage() {
  return <><a className="skip-link" href="#main-content">Skip to content</a><Header /><main id="main-content" className="catalog-page section-shell"><div className="catalog-page-heading"><p className="eyebrow"><span />FOLLOW YOUR CURIOSITY</p><h1>Discover your next world.</h1><p>Start with a genre, a title, an author, or an ISBN. We’ll look in the catalog—not make books up.</p></div><DiscoverySearch showExamples={false} /><section className="catalog-genres" aria-labelledby="discover-genres"><div className="section-heading"><div><p className="eyebrow">A SHELF FOR EVERY SIDE OF YOU</p><h2 id="discover-genres">Where would you like to go?</h2></div></div><div className="genre-grid">{genres.map((genre) => <Link className="genre-card" key={genre.id} href={`/search?genre=${genre.id}`} aria-label={`Explore ${genre.name}`}><span className="genre-icon"><Icon name={genre.icon} size={24} /></span><span><strong>{genre.name}</strong><small>{genre.description}</small></span><Icon name="arrow" size={18} /></Link>)}</div></section></main><footer className="site-footer"><div className="section-shell footer-inner"><Brand compact /><p>{brand.tagline}</p><span>Made for curious minds. © 2026 MYA</span></div></footer></>;
}
