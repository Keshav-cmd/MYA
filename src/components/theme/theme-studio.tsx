"use client";

/* eslint-disable @next/next/no-img-element -- The mockups hotlink real Open Library covers and never copy provider artwork. */
import { useState } from "react";
import { Icon, type IconName } from "@/components/ui/icon";
import { ThemeOptions } from "@/components/theme/theme-options";
import { useTheme } from "@/components/theme/theme-provider";
import { themes } from "@/config/themes";
import { bookSource, coverUrl, themeBooks, type ThemeBook } from "@/config/theme-books";

const sampleBooks = [themeBooks[0], themeBooks[1], themeBooks[2]] as const;
const moods = ["A little perspective", "Make room for ideas", "A fresh start"] as const;

function CoverImage({ book }: { book: ThemeBook }) {
  const [failed, setFailed] = useState(false);
  return <div className="mock-cover-stage">{failed ? <div className="mock-cover-fallback" role="img" aria-label={`Cover unavailable for ${book.title}`}><Icon name="book" size={22} /><span>{book.title}</span><small>Open Library cover unavailable</small></div> : <img src={coverUrl(book.isbn)} alt={`Cover of ${book.title}`} width={160} height={240} loading="eager" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} />}</div>;
}

function MockBookCard({ book, label }: { book: ThemeBook; label?: string }) {
  return <article className="mock-book-card"><CoverImage book={book} /><div className="mock-book-copy"><h4>{book.title}</h4><p>{book.author}</p>{label && <span>{label}</span>}</div></article>;
}

function MockWindow({ icon, title, children }: { icon: IconName; title: string; children: React.ReactNode }) {
  return <div className="mock-window"><div className="mock-window-bar"><span className="mock-window-title"><Icon name={icon} size={18} />{title}</span><span className="mock-badge">MOCKUP · NOT LIVE</span></div><div className="mock-window-body">{children}</div></div>;
}

function DiscoveryMockup() {
  const [mood, setMood] = useState<(typeof moods)[number]>(moods[0]);
  const featured = mood === moods[0] ? sampleBooks[0] : mood === moods[1] ? sampleBooks[1] : sampleBooks[2];
  const others = sampleBooks.filter((book) => book.id !== featured.id);
  return <MockWindow icon="sparkles" title="AI book discovery feed"><div className="ai-layout"><div className="ai-intro"><h3>What are you in the mood for?</h3><p>A little curiosity can take you somewhere new. This is an illustrative discovery prompt, not an AI service.</p><div className="mock-prompt"><Icon name="search" size={18} /><span>{mood === moods[0] ? "I’d like a different perspective." : mood === moods[1] ? "I want to make room for new ideas." : "I’m ready for a small fresh start."}</span><Icon name="arrow" size={17} /></div><div className="mock-chips" role="group" aria-label="Sample discovery moods">{moods.map((item) => <button key={item} type="button" className="mock-chip" aria-pressed={mood === item} onClick={() => setMood(item)}>{item}</button>)}</div></div><aside className="ai-glass"><Icon name="sparkles" size={24} /><span>Illustrative suggestion</span><h4>A little serendipity.</h4><p>{mood === moods[0] ? "A different perspective can be the start of a very good story." : mood === moods[1] ? "Leave a little room for the ideas you haven’t met yet." : "Sometimes a small step is all a new chapter needs."}</p></aside></div><div className="mock-book-grid">{[featured, ...others].map((book) => <MockBookCard key={book.id} book={book} label={book.tag} />)}</div></MockWindow>;
}

function BookshelfMockup() {
  const [filter, setFilter] = useState<"All books" | "Reading" | "Want to read">("All books");
  const filters = ["All books", "Reading", "Want to read"] as const;
  const visible = filter === "All books" ? sampleBooks : sampleBooks.filter((book) => book.shelf === filter);
  return <MockWindow icon="layers" title="Personal library / bookshelf"><div className="shelf-layout"><aside className="shelf-sidebar"><div className="shelf-person"><span className="shelf-avatar">R</span><div><strong>Sample reader</strong><small>Illustrative shelf</small></div></div><div className="shelf-tabs" role="group" aria-label="Sample shelf filters">{filters.map((item) => <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}<span>{item === "All books" ? sampleBooks.length : sampleBooks.filter((book) => book.shelf === item).length}</span></button>)}</div><p className="shelf-note">This is a sample shelf. Nothing is saved to an account.</p></aside><div><div className="shelf-main-heading"><h3>{filter === "All books" ? "A shelf that feels like you." : filter === "Reading" ? "Between the pages." : "For another chapter."}</h3><span>{visible.length} {visible.length === 1 ? "book" : "books"}</span></div><div className="mock-book-grid">{visible.map((book) => <MockBookCard key={book.id} book={book} label={book.shelf} />)}</div></div></div></MockWindow>;
}

function DiscussionMockup() {
  const book = themeBooks[0];
  return <MockWindow icon="message" title="Book detail & reader discussion"><div className="detail-layout"><CoverImage book={book} /><div className="detail-copy"><h3>{book.title}</h3><p className="detail-author">{book.author}</p><div className="detail-tags"><span>Fiction</span><span>Second chances</span></div><p className="detail-prompt">What would you do if you could try another life? An illustrative discussion prompt, not catalog metadata.</p><button className="mock-action" type="button" disabled><Icon name="bookmark" size={15} />Save to shelf · not live</button></div></div><section className="discussion" aria-labelledby="sample-discussion"><div className="discussion-heading"><h4 id="sample-discussion">Reader discussion</h4><span>Fictional sample comments · no live posts</span></div><div className="discussion-grid"><article className="discussion-comment"><strong>Sample reader A</strong><p>“I’d start with the lives that felt impossible at the time.”</p></article><article className="discussion-comment"><strong>Sample reader B</strong><p>“The idea of a second chance makes me want to look at this one differently.”</p></article></div><div className="discussion-input"><input aria-label="Sample discussion input (not live)" placeholder="Reader discussions are not live yet." disabled /><button type="button" className="mock-action" disabled>Post comment · not live</button></div></section></MockWindow>;
}

function CoverStressTest() {
  return <><div className="cover-test-grid">{themeBooks.map((book) => <a className="cover-test-card" key={book.id} href={bookSource(book.isbn)} target="_blank" rel="noreferrer" aria-label={`Open Library: ${book.title}`}><CoverImage book={book} /><p>{book.title}</p><span>{book.tone} cover</span></a>)}</div><p className="cover-source-note">Real cover artwork linked directly from <a href="https://openlibrary.org/dev/docs/api/covers" target="_blank" rel="noreferrer">Open Library</a>. Bright, dark, and minimalist covers share the same card structure; no catalog data or ratings are fabricated.</p></>;
}

function ThemeComparison() {
  return <div className="theme-comparison-grid">{themes.map((theme) => <article className="theme-comparison-card" data-theme={theme.id} key={theme.id} aria-label={`${theme.name} cover preview`}><h3>{theme.name}<span>.</span></h3><div className="mock-book-grid">{sampleBooks.map((book) => <CoverImage key={book.id} book={book} />)}</div><span className="comparison-tag">Same books. Different mood.</span></article>)}</div>;
}

function SectionHeading({ number, title, description, id }: { number: string; title: string; description: string; id: string }) {
  return <div className="studio-section-heading"><div><p className="eyebrow">{number} / DESIGN PREVIEW</p><h2 id={id}>{title}</h2></div><p>{description}</p></div>;
}

export function ThemeStudio() {
  const { preference, theme } = useTheme();
  const selected = themes.find((item) => item.id === theme)!;
  return <><header className="studio-heading"><p className="eyebrow"><span />THE MYA THEME STUDIO</p><h1>One library. <em>Three moods.</em></h1><p>The same components, spacing, and flows—three different ways to feel at home. Choose a theme and see it applied across every preview.</p></header><div className="studio-notice"><Icon name="sparkles" size={19} /><span><strong>Design previews only.</strong> AI discovery, shelves, and reader discussions below are mockups, not live features. Live catalog search is unchanged.</span></div><section className="studio-selector" aria-labelledby="theme-switcher-title"><div className="studio-selector-heading"><h2 id="theme-switcher-title">Theme switcher</h2><p aria-live="polite">{preference === "system" ? "Following your device" : "Your saved choice"} · {selected.name}</p></div><ThemeOptions /></section><nav className="studio-nav" aria-label="Theme preview sections"><a href="#ai-discovery"><Icon name="sparkles" size={15} />AI discovery</a><a href="#bookshelf"><Icon name="layers" size={15} />Bookshelf</a><a href="#book-discussion"><Icon name="message" size={15} />Book & discussion</a><a href="#cover-stress-test"><Icon name="grid" size={15} />Cover stress test</a></nav><section className="studio-section" id="ai-discovery" aria-labelledby="ai-discovery-title"><SectionHeading id="ai-discovery-title" number="01" title="AI Book Discovery Feed" description="Illustrative suggestions; no AI calls are made." /><DiscoveryMockup /></section><section className="studio-section" id="bookshelf" aria-labelledby="bookshelf-title"><SectionHeading id="bookshelf-title" number="02" title="Personal Library / Bookshelf" description="A sample shelf; nothing is saved." /><BookshelfMockup /></section><section className="studio-section" id="book-discussion" aria-labelledby="book-discussion-title"><SectionHeading id="book-discussion-title" number="03" title="Book Detail & Reader Discussion" description="Fictional sample comments; no live posts." /><DiscussionMockup /></section><section className="studio-section" id="cover-stress-test" aria-labelledby="cover-stress-title"><SectionHeading id="cover-stress-title" number="04" title="Real covers, real contrast." description="Bright, dark, and minimalist artwork." /><CoverStressTest /></section><section className="studio-section" aria-labelledby="comparison-title"><SectionHeading id="comparison-title" number="05" title="Same components. Three distinct moods." description="All three themes, side by side." /><ThemeComparison /></section></>;
}
