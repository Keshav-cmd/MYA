"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ThemeOptions } from "@/components/theme/theme-options";
import { Icon } from "@/components/ui/icon";

export function ThemeSwitcher() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  return <div className="theme-switcher" ref={root} onKeyDown={(event) => { if (event.key === "Escape" && open) { setOpen(false); trigger.current?.focus(); } }}>
    <button className="theme-trigger" ref={trigger} type="button" aria-label="Change theme" aria-expanded={open} aria-controls="header-theme-menu" onClick={() => setOpen(!open)}><Icon name="palette" size={20} /><span className="theme-trigger-label">Theme</span><Icon name="chevron" size={13} /></button>
    {open && <div className="theme-popover" id="header-theme-menu"><div className="theme-popover-heading"><div><strong>Make it yours.</strong><p>Three moods. One MYA.</p></div><Icon name="sparkles" size={22} /></div><ThemeOptions compact onSelect={() => setOpen(false)} /><Link className="theme-studio-link" href="/themes" onClick={() => setOpen(false)}>Explore the theme studio <Icon name="arrow" size={15} /></Link></div>}
  </div>;
}
