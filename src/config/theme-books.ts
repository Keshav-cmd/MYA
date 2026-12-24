export type ThemeBook = {
  id: string;
  title: string;
  author: string;
  isbn: string;
  tone: "Dark" | "Minimalist" | "Bright";
  tag: string;
  shelf: "Reading" | "Want to read";
};

export const themeBooks = [
  { id: "midnight-library", title: "The Midnight Library", author: "Matt Haig", isbn: "9780525559474", tone: "Dark", tag: "A little perspective", shelf: "Reading" },
  { id: "creative-act", title: "The Creative Act", author: "Rick Rubin", isbn: "9780593652886", tone: "Minimalist", tag: "Make room for ideas", shelf: "Want to read" },
  { id: "atomic-habits", title: "Atomic Habits", author: "James Clear", isbn: "9780735211292", tone: "Bright", tag: "Small steps, big shifts", shelf: "Want to read" },
  { id: "alchemist", title: "The Alchemist", author: "Paulo Coelho", isbn: "9780061122415", tone: "Bright", tag: "Follow your curiosity", shelf: "Want to read" },
  { id: "crime-punishment", title: "Crime and Punishment", author: "Fyodor Dostoyevsky", isbn: "9780140449136", tone: "Dark", tag: "An intriguing detour", shelf: "Want to read" },
  { id: "little-prince", title: "The Little Prince", author: "Antoine de Saint-Exupéry", isbn: "9780156012195", tone: "Bright", tag: "Look a little closer", shelf: "Want to read" },
] as const satisfies readonly ThemeBook[];

export function coverUrl(isbn: string) { return `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false`; }
export function bookSource(isbn: string) { return `https://openlibrary.org/isbn/${isbn}`; }
