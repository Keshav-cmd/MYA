import type { ReactNode, SVGProps } from "react";

export type IconName =
  | "book"
  | "search"
  | "arrow"
  | "sparkles"
  | "leaf"
  | "compass"
  | "heart"
  | "menu"
  | "x"
  | "check"
  | "chevron"
  | "globe"
  | "feather"
  | "layers"
  | "sun"
  | "moon"
  | "coffee"
  | "monitor"
  | "palette"
  | "message"
  | "bookmark"
  | "grid"
  | "plus";

const paths: Record<IconName, ReactNode> = {
  book: <><path d="M12 6.5C9.5 4.5 6 4 3 5v14c3-1 6.5-.5 9 1.5 2.5-2 6-2.5 9-1.5V5c-3-1-6.5-.5-9 1.5Z" /><path d="M12 6.5v14M6 8.5c1.3-.2 2.6.1 3.8.7M6 12c1.3-.2 2.6.1 3.8.7M14.2 9.2c1.2-.6 2.5-.9 3.8-.7M14.2 12.7c1.2-.6 2.5-.9 3.8-.7" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
  arrow: <><path d="M4 12h15M13 5l7 7-7 7" /></>,
  sparkles: <><path d="m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3Z" /><path d="M20 3v4M18 5h4M4 18v3M2.5 19.5h3" /></>,
  leaf: <><path d="M20 4c-8-1-15 2-15 9a6 6 0 0 0 6 6c7 0 10-7 9-15Z" /><path d="M4 21 15 10M9 16v-5M9 16h5" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z" /></>,
  heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />,
  menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  x: <><path d="m6 6 12 12M18 6 6 18" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z" /></>,
  feather: <><path d="M20 4c-5-3-12 0-14 7L4 20l9-2c7-2 10-9 7-14Z" /><path d="m4 20 10-10M8 16h5M12 12V8" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <path d="M20.9 13.1A9 9 0 0 1 10.9 3a9 9 0 1 0 10 10.1Z" />,
  coffee: <><path d="M4 8h13v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8ZM17 9h1a3 3 0 0 1 0 6h-1M3 21h16M8 2v3m4-3v3" /></>,
  monitor: <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8m-4-4v4" /></>,
  palette: <><path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.5-3.3 1.6 1.6 0 0 1 1.2-2.7H17a4 4 0 0 0 4-4 8 8 0 0 0-9-8Z" /><path d="M7.5 11h.01M9 7.5h.01M13 6.5h.01M16.5 9h.01" strokeWidth="2.5" /></>,
  message: <><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5 8 8 0 0 1-3.3-.7L4 20l1.7-5.2a8 8 0 0 1-.7-3.3A7.5 7.5 0 0 1 12.5 4 7.5 7.5 0 0 1 20 11.5Z" /><path d="M9 11h7m-7 3h4" /></>,
  bookmark: <path d="M6 4h12v17l-6-4-6 4V4Z" />,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
};

export function Icon({ name, size = 20, ...props }: SVGProps<SVGSVGElement> & { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>
      {paths[name]}
    </svg>
  );
}
