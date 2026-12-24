"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { ProviderAttribution } from "@/components/catalog/provider-attribution";
import { exampleQueries } from "@/config/brand";
import { discoveryQuerySchema } from "@/lib/validation/discovery";
import { Icon } from "@/components/ui/icon";

export function DiscoverySearch({ initialQuery = "", showExamples = true, id = "discovery-query" }: { initialQuery?: string; showExamples?: boolean; id?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [status, setStatus] = useState<"idle" | "error">("idle");
  const [message, setMessage] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function chooseQuery(value: string) {
    setQuery(value);
    setStatus("idle");
    setMessage("");
    inputRef.current?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = discoveryQuerySchema.safeParse(query);
    if (!parsed.success) {
      setStatus("error");
      setMessage(parsed.error.issues[0]?.message ?? "Please describe what you’re looking for.");
      inputRef.current?.focus();
      return;
    }
    setQuery(parsed.data);
    setStatus("idle");
    setMessage("");
    router.push(`/search?q=${encodeURIComponent(parsed.data)}`);
  }

  return (
    <div className="discovery-search">
      <form action="/search" method="get" onSubmit={handleSubmit} noValidate>
        <label className="sr-only" htmlFor={id}>Describe what you’re looking for</label>
        <div className={`search-shell ${status === "error" ? "search-shell-error" : ""}`}>
          <Icon name="search" size={22} />
          <input id={id} ref={inputRef} name="q" type="search" placeholder="Describe what you’re looking for…" value={query} maxLength={500} aria-invalid={status === "error"} aria-describedby={message ? `${id}-feedback` : `${id}-hint`} onChange={(event) => { setQuery(event.target.value); if (status !== "idle") { setStatus("idle"); setMessage(""); } }} />
          <button type="submit" className="search-submit">Search books <Icon name="arrow" size={18} /></button>
        </div>
      </form>
      <div className="search-tools"><p id={`${id}-hint`} className="search-hint">A mood, a question, a favorite book—start anywhere.</p><ProviderAttribution compact /></div>
      {showExamples && <div className="query-examples" aria-label="Example searches">{exampleQueries.map((example) => <button key={example} type="button" onClick={() => chooseQuery(example)}>{example}<Icon name="arrow" size={13} /></button>)}</div>}
      {message && <div id={`${id}-feedback`} className="search-feedback search-feedback-error" role="alert"><Icon name="compass" size={19} /><p>{message}</p></div>}
    </div>
  );
}
