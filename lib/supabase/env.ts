/** Public Supabase env used by browser + SSR clients. */

export type SupabasePublicEnv = {
  url: string;
  key: string;
};

/**
 * Prefer the publishable key (current Supabase docs). Fall back to the legacy
 * anon key so existing local `.env.local` files keep working.
 */
export function getSupabasePublicEnv(): SupabasePublicEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return null;
  return { url, key };
}

export function hasSupabaseEnv() {
  return getSupabasePublicEnv() != null;
}
