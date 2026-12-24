import Link from "next/link";
import { Icon } from "@/components/ui/icon";

export default function NotFound() {
  return <main className="state-page"><div><Icon name="book" size={38} /><h1>This shelf is empty.</h1><p>We couldn’t find that page. Let’s get you back to somewhere with a little more possibility.</p><Link href="/">Back to MYA <Icon name="arrow" size={17} /></Link></div></main>;
}
