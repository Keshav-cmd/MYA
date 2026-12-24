"use client";

import { Icon } from "@/components/ui/icon";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="state-page"><div><Icon name="compass" size={38} /><h1>A small detour.</h1><p>Something didn’t load as expected. Please try again; your next chapter is still waiting.</p><button type="button" onClick={reset}>Try again <Icon name="arrow" size={17} /></button></div></main>;
}
