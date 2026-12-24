"use client";

/* eslint-disable @next/next/no-img-element -- Provider cover URLs must remain direct and are not proxied or cached by MYA. */
import { useState } from "react";
import { BookCoverPlaceholder } from "@/components/ui/book-cover-placeholder";

export function BookCover({ url, title, author, large = false }: { url: string | null; title: string; author?: string; large?: boolean }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  if (!url || failedUrl === url) return <BookCoverPlaceholder title={title} author={author} />;
  return <div className={`catalog-cover ${large ? "catalog-cover-large" : ""}`}><img src={url} alt={`Cover of ${title}`} width={240} height={360} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailedUrl(url)} /></div>;
}
