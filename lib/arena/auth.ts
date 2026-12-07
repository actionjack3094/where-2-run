import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

export async function requireAuthenticatedUserId(request: Request) {
  const env = getSupabasePublicEnv();
  if (!env) return null;

  const cookieStore = await cookies();
  const cookieClient = createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot persist refreshed auth cookies.
        }
      },
    },
  });

  const {
    data: { user: cookieUser },
  } = await cookieClient.auth.getUser();
  if (cookieUser?.id) return cookieUser.id;

  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return null;

  const headerClient = createClient(env.url, env.key);
  const {
    data: { user: headerUser },
  } = await headerClient.auth.getUser(token);

  return headerUser?.id ?? null;
}

export async function requireActionUserId(accessToken?: string | null) {
  const headers = new Headers();
  if (accessToken) headers.set("authorization", `Bearer ${accessToken}`);
  return requireAuthenticatedUserId(new Request("http://localhost/action", { headers }));
}
