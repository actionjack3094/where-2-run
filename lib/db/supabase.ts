import { createBrowserClient } from "@supabase/auth-helpers-nextjs";
import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";
import type { AppDatabase } from "@/types/database.types";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

/**
 * Lazy public client helpers.
 * Never throw at module evaluation — missing env must not break `next build`.
 */
function requirePublicEnv() {
  const env = getSupabasePublicEnv();
  if (!env) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    );
  }
  return env;
}

export function createClient() {
  const env = requirePublicEnv();
  return createBrowserClient<AppDatabase>(env.url, env.key);
}

let serverClient: SupabaseClient<AppDatabase> | null = null;

function getServerClient() {
  if (serverClient) return serverClient;
  const env = requirePublicEnv();
  serverClient = createSupabaseClient<AppDatabase>(env.url, env.key);
  return serverClient;
}

/**
 * Lazy proxy so importing `{ supabase }` is safe during build / SSR when env
 * vars are absent, as long as callers do not touch the client until runtime.
 */
export const supabase = new Proxy({} as SupabaseClient<AppDatabase>, {
  get(_target, property, receiver) {
    const client =
      typeof window === "undefined" ? getServerClient() : createClient();
    const value = Reflect.get(client as object, property, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
