"use client";

import Link from "next/link";
import { useState } from "react";
import { Brand } from "@/components/ui/brand";
import { Icon } from "@/components/ui/icon";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";

const links = [
  { href: "/discover", label: "Discover" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#about", label: "About MYA" },
];

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header" onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}>
      <div className="section-shell header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}
        </nav>
        <div className="header-actions"><ThemeSwitcher /><Link className="header-cta" href="/discover">Start exploring <Icon name="arrow" size={17} /></Link><button className="menu-toggle" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}><Icon name={open ? "x" : "menu"} size={24} /></button></div>
      </div>
      {open && (
        <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">
          {links.map((link) => <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}<Icon name="arrow" size={17} /></Link>)}
        </nav>
      )}
    </header>
  );
}
