"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { AppDatabase } from "@/types/database.types";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

export function createClient() {
  const env = getSupabasePublicEnv();
  if (!env) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    );
  }
  return createBrowserClient<AppDatabase>(env.url, env.key);
}

/**
 * Lazy browser client for existing call sites that import `{ supabase }`.
 * Only constructed when a property is first accessed, so missing env vars do
 * not crash demo pages that never touch Supabase.
 */
export const supabase = new Proxy({} as ReturnType<typeof createClient>, {
  get(_target, property, receiver) {
    const client = createClient();
    const value = Reflect.get(client, property, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
