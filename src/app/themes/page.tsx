import type { Metadata } from "next";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { ThemeStudio } from "@/components/theme/theme-studio";

export const metadata: Metadata = { title: "Theme studio | MYA", description: "Explore Warm Editorial, Midnight Ink, and Modernist Café across MYA’s interface and clearly labeled design mockups." };

export default function ThemesPage() {
  return <><a className="skip-link" href="#main-content">Skip to content</a><Header /><main id="main-content" className="theme-studio section-shell"><ThemeStudio /></main><Footer /></>;
}
