import Link from "next/link";
import { Icon } from "@/components/ui/icon";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="brand" aria-label="MYA home">
      <span className="brand-mark"><Icon name="book" size={23} /></span>
      <span className="brand-word">MYA<span>.</span></span>
      {!compact && <span className="brand-caption">a world for every reader</span>}
    </Link>
  );
}
