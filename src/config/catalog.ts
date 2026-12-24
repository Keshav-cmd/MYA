import { genres } from "./brand";

export const catalogPageSize = 10;
export const catalogGenreQueries: Record<string, string> = {
  fiction: "subject:fiction",
  mystery: "subject:mystery",
  philosophy: "subject:philosophy",
  "personal-growth": "subject:self-help",
  science: "subject:science",
  poetry: "subject:poetry",
};

export function catalogGenreName(id: string | null | undefined): string | null {
  return genres.find((genre) => genre.id === id)?.name ?? null;
}

export function catalogQuery(q?: string, genre?: string): string {
  return q?.trim() || (genre ? catalogGenreQueries[genre] ?? genre : "");
}
