import Image from "next/image";
import { Header } from "@/components/layout/header";
import { DiscoverySearch } from "@/components/discovery-search";
import { Brand } from "@/components/ui/brand";
import { Icon } from "@/components/ui/icon";
import { brand, genres } from "@/config/brand";

const steps = [
  { number: "01", title: "Start with a feeling", description: "A rainy evening. A big question. A book you can’t stop thinking about. Tell MYA what’s on your mind.", icon: "sparkles" },
  { number: "02", title: "Find your kind of book", description: "Thoughtful recommendations, real books, and a short reason why each one belongs on your radar.", icon: "compass" },
  { number: "03", title: "Make room on your shelf", description: "Save what speaks to you, track your reading, and build a library that feels like you.", icon: "layers" },
] as const;

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header />
      <main id="main-content">
        <section className="hero section-shell" id="discover" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><span />{brand.tagline}</p>
            <h1 id="hero-title">There’s a book out<br className="desktop-break" /> there for you.<br className="desktop-break" /> <em>Let’s find it.</em></h1>
            <p className="hero-description">For the mood you’re in, the questions you’re asking, and the worlds you haven’t found yet. Your next great read starts with a little curiosity.</p>
            <DiscoverySearch />
            <div className="hero-note"><Icon name="heart" size={16} /><span>Thoughtfully found. Personally yours.</span></div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-outline" />
            <div className="hero-arch"><Image src="/images/reading-nook.jpg" alt="" fill priority sizes="(max-width: 760px) 85vw, 480px" className="hero-photo" /><div className="hero-photo-shade" /></div>
            <span className="art-index">THE READING ROOM / 01</span>
            <div className="art-card"><span className="art-card-icon"><Icon name="book" size={29} /></span><div><span>ONE GOOD BOOK</span><p>can change everything.</p></div><Icon name="sparkles" size={19} /></div>
            <span className="art-side-note">A LITTLE CURIOSITY GOES A LONG WAY</span>
          </div>
        </section>

        <section className="genre-section section-shell" aria-labelledby="genres-title">
          <div className="section-heading"><div><p className="eyebrow">FOLLOW YOUR CURIOSITY</p><h2 id="genres-title">A shelf for every side of you.</h2></div><p>Start with what you love.<br />Leave room for what surprises you.</p></div>
          <div className="genre-grid">
            {genres.map((genre) => <a className="genre-card" key={genre.id} href={`/search?genre=${genre.id}`} aria-label={`Explore ${genre.name}`}><span className="genre-icon"><Icon name={genre.icon} size={24} /></span><span><strong>{genre.name}</strong><small>{genre.description}</small></span><Icon name="arrow" size={18} /></a>)}
          </div>
        </section>

        <section className="how-section" id="how-it-works" aria-labelledby="how-title">
          <div className="section-shell"><div className="section-heading"><div><p className="eyebrow">LESS SCROLLING. MORE SERENDIPITY.</p><h2 id="how-title">A better way to find your next read.</h2></div><span className="section-flourish"><Icon name="sparkles" size={30} /></span></div><div className="steps-grid">{steps.map((step) => <article key={step.number} className="step"><span className="step-number">{step.number}</span><Icon name={step.icon} size={26} /><h3>{step.title}</h3><p>{step.description}</p></article>)}</div></div>
        </section>

        <section className="about-section section-shell" id="about" aria-labelledby="about-title"><div className="about-mark"><Icon name="feather" size={34} /></div><p className="eyebrow">A NOTE FROM MYA</p><h2 id="about-title">The right book doesn’t just fill a shelf.<br /><em>It opens a door.</em></h2><p>MYA is a quieter corner of the internet for people who love getting lost in a good book—and for those still looking for their first one.</p><span className="about-handle">{brand.handle}</span></section>
      </main>
      <footer className="site-footer"><div className="section-shell footer-inner"><Brand compact /><p>{brand.tagline}</p><span>Made for curious minds. © 2026 MYA</span></div></footer>
    </>
  );
}
