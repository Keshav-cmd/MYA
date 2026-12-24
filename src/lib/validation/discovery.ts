import { z } from "zod";

export const discoveryQuerySchema = z
  .string()
  .trim()
  .min(3, "Tell us a little more—at least 3 characters.")
  .max(500, "Keep your description under 500 characters.");

export type DiscoveryQuery = z.infer<typeof discoveryQuerySchema>;
