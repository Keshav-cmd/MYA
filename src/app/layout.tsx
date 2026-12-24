import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/plus-jakarta-sans/wght-italic.css";
import "@fontsource-variable/fredoka";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { themeBootstrapScript } from "@/config/themes";
import "./globals.css";
import "./themes.css";

export const metadata: Metadata = {
  title: "MYA — Find your next world.",
  description: "A thoughtful book-discovery experience for curious minds. Find books for your mood, your questions, and your next chapter.",
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: "MYA — Find your next world.",
    description: "There’s a book out there for you. Let’s find it.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#FAF8F5" }, { media: "(prefers-color-scheme: dark)", color: "#0F1117" }] };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} /></head>
      <body><ThemeProvider>{children}</ThemeProvider></body>
    </html>
  );
}
