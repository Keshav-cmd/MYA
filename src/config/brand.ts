export const brand = {
  name: "MYA",
  tagline: "Find your next world.",
  handle: "@mya.library",
  instagramUrl: "https://www.instagram.com/mya.library/",
  founder: "Keshav Jha",
} as const;

export const exampleQueries = [
  "Books that make me think differently",
  "A novel that feels like a rainy evening",
  "Something similar to Atomic Habits",
  "Beginner-friendly philosophy books",
] as const;

export const genres = [
  { id: "fiction", name: "Fiction", description: "Other lives. Other worlds.", icon: "book" },
  { id: "mystery", name: "Mystery", description: "Follow the unexpected.", icon: "compass" },
  { id: "philosophy", name: "Philosophy", description: "Questions worth asking.", icon: "sparkles" },
  { id: "personal-growth", name: "Personal growth", description: "Small steps. New perspectives.", icon: "leaf" },
  { id: "science", name: "Science & nature", description: "A little more wonder.", icon: "globe" },
  { id: "poetry", name: "Poetry", description: "A few words. A whole feeling.", icon: "feather" },
] as const;
