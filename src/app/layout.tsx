import type { Metadata, Viewport } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/lora";
import "./globals.css";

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

export const viewport: Viewport = { themeColor: "#141a17" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
