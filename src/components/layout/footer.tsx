import Link from "next/link";
import { brand } from "@/config/brand";
import { Brand } from "@/components/ui/brand";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="section-shell footer-inner">
        <Brand compact />
        <p>{brand.tagline}</p>
        <div className="footer-meta">
          <span>Made for curious minds. © 2026 MYA <span aria-hidden="true">·</span> <Link href="/themes">Themes</Link></span>
          <span>Founder & CEO: {brand.founder} <span aria-hidden="true">·</span> <a href={brand.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label={`MYA on Instagram: ${brand.handle}`}>{brand.handle}</a></span>
        </div>
      </div>
    </footer>
  );
}
