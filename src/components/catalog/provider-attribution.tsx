import Image from "next/image";

export function ProviderAttribution({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`provider-attribution ${compact ? "provider-attribution-compact" : ""}`}>
      <a href="https://www.google.com/" target="_blank" rel="noreferrer" aria-label="Powered by Google">
        <Image src="/images/powered-by-google.png" alt="Powered by Google" width={62} height={30} />
      </a>
    </div>
  );
}
