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
  | "layers";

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
};

export function Icon({ name, size = 20, ...props }: SVGProps<SVGSVGElement> & { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>
      {paths[name]}
    </svg>
  );
}
