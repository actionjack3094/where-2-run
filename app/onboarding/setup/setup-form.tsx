"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveOnboardingIdentity } from "@/lib/actions/onboarding-profile";

export function OnboardingSetupForm({
  initialName,
  initialAddress,
}: {
  initialName: string;
  initialAddress: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [address, setAddress] = useState(initialAddress);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="mt-8 grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        setPending(true);
        setError(null);
        void saveOnboardingIdentity({ displayName: name, addressOrZip: address }).then((result) => {
          setPending(false);
          if (result.error) {
            setError(result.error);
            return;
          }
          router.push(result.nextPath ?? "/onboarding");
          router.refresh();
        });
      }}
    >
      <label className="grid gap-2 text-sm text-stone-600">
        Display name
        <input
          name="displayName"
          required
          minLength={1}
          maxLength={48}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="h-12 rounded-lg border border-amber-500/30 bg-white px-3 text-stone-900 outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
        />
      </label>
      <label className="grid gap-2 text-sm text-stone-600">
        Home address or ZIP
        <input
          name="address"
          required
          minLength={3}
          maxLength={200}
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          placeholder="78701 Austin, TX"
          className="h-12 rounded-lg border border-amber-500/30 bg-white px-3 text-stone-900 outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 w-fit items-center justify-center rounded-md bg-gold-strong px-5 text-[11px] font-semibold uppercase tracking-widest text-stone-900 disabled:opacity-50"
      >
        {pending ? "Saving…" : "Save and continue"}
      </button>
      {error ? <p className="text-sm text-stone-600">{error}</p> : null}
    </form>
  );
}
