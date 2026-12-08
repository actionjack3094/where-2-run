"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { hasStanceVector } from "@/lib/ideology/stance";
import { createClient } from "@/lib/supabase/client";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";

type Mode = "sign-in" | "create-account";

const INPUT_CLASS =
  "h-12 w-full rounded-md border border-gold/40 bg-white px-4 text-sm text-stone-900 outline-none placeholder:text-stone-400 focus-visible:ring-2 focus-visible:ring-gold/60";

function safeNextPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return null;
  }
  if (value.includes("://") || value.includes("\\") || value.includes("\0")) return null;
  return value;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<Mode>(
    searchParams.get("mode") === "create" ? "create-account" : "sign-in",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const signingIn = mode === "sign-in";
  const submitLabel = signingIn ? "Sign In" : "Create Account";

  async function routeAfterAuth(userId: string, client: ReturnType<typeof createClient>) {
    const { data, error: profileError } = await client
      .from("users")
      .select("stance_vector")
      .eq("id", userId)
      .maybeSingle();

    if (profileError) {
      setError(profileError.message);
      setBusy(false);
      return;
    }

    const complete = hasStanceVector(data?.stance_vector);

    if (complete) {
      router.push(safeNextPath(searchParams.get("next")) ?? "/");
      router.refresh();
      return;
    }

    // New accounts confirm name + district before the ideology diagnostic.
    router.push("/onboarding/setup");
    router.refresh();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);

    if (!hasSupabaseEnv()) {
      setError("Supabase is not configured yet. Demo mode is read-only until env vars are set.");
      setBusy(false);
      return;
    }

    const supabase = createClient();
    const credentials = {
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/confirm?next=/`,
      },
    };

    if (signingIn) {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });
      if (authError) {
        setError(authError.message);
        setBusy(false);
        return;
      }

      const userId = data.user?.id ?? data.session?.user.id;
      if (!userId) {
        setError("Sign in did not return a session.");
        setBusy(false);
        return;
      }

      await routeAfterAuth(userId, supabase);
      return;
    }

    const { data, error: authError } = await supabase.auth.signUp(credentials);
    if (authError) {
      setError(authError.message);
      setBusy(false);
      return;
    }

    if (data.user && (data.user.identities?.length ?? 0) === 0) {
      setError("User already registered");
      setBusy(false);
      return;
    }

    if (!data.session) {
      setNotice("Check your email to confirm your account, then sign in.");
      setBusy(false);
      return;
    }

    const userId = data.user?.id ?? data.session.user.id;
    await routeAfterAuth(userId, supabase);
  }

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setNotice(null);
  }

  return (
    <main className="flex min-h-full w-full flex-1 flex-col items-center justify-center bg-stone-50 px-6 py-16 text-stone-900">
      <section className="w-full max-w-md rounded-xl border border-gold/40 bg-white p-6 shadow-[inset_3px_0_0_0_var(--gold-strong)] sm:p-8">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-amber-800">
          WHERE 2 RUN
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-stone-900">
          {signingIn ? "Sign in" : "Create account"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          {signingIn
            ? "Pick up your ballot, debates, and soapbox with the same email."
            : "Map your ZIP, calibrate your stance, then see which primaries match."}
        </p>

        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mt-8 grid grid-cols-2 gap-2 rounded-lg border border-amber-500/30 bg-white p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={signingIn}
            onClick={() => switchMode("sign-in")}
            className={cn(
              "civic-touch rounded-md text-[11px] font-medium uppercase tracking-widest transition-colors",
              signingIn ? "bg-gold/15 text-amber-800" : "text-stone-600 hover:text-stone-700",
            )}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!signingIn}
            onClick={() => switchMode("create-account")}
            className={cn(
              "civic-touch rounded-md text-[11px] font-medium uppercase tracking-widest transition-colors",
              !signingIn ? "bg-gold/15 text-amber-800" : "text-stone-600 hover:text-stone-700",
            )}
          >
            Create Account
          </button>
        </div>

        <form method="post" onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-2">
            <span className="text-[11px] font-medium uppercase tracking-widest text-stone-600">
              Email
            </span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-[11px] font-medium uppercase tracking-widest text-stone-600">
              Password
            </span>
            <input
              type="password"
              name="password"
              autoComplete={signingIn ? "current-password" : "new-password"}
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={6}
              required
              className={INPUT_CLASS}
            />
          </label>
          <Button type="submit" variant="gold" size="full" disabled={busy}>
            {busy ? "Checking ticket…" : submitLabel}
          </Button>
          {error ? (
            <p className="text-sm leading-6 text-red-400" role="alert">
              {error}
            </p>
          ) : null}
          {notice ? <p className="text-sm leading-6 text-stone-600">{notice}</p> : null}
        </form>
      </section>
    </main>
  );
}
