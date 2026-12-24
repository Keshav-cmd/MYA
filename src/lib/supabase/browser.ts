import { createBrowserClient } from "@supabase/ssr";
import { getPublicSupabaseConfig } from "@/lib/env";
import type { Database } from "@/types/database";

export function createBrowserSupabase() {
  const config = getPublicSupabaseConfig();
  return createBrowserClient<Database>(config.url, config.publishableKey);
}
