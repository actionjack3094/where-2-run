"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  findExactBallotByAddress,
  type OverlappingPrimaryCard,
} from "@/lib/actions/ballot-districts";
import { GeneralOutlookBadge } from "@/components/platform/GeneralOutlookBadge";
import type { ResolvedDistricts } from "@/lib/civic/resolve-districts";

export function FindExactBallotBar({
  signedIn,
  initialAddress = "78701 Austin, TX",
}: {
  signedIn: boolean;
  initialAddress?: string;
}) {
  const router = useRouter();
  const [address, setAddress] = useState(initialAddress);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resolved, setResolved] = useState<ResolvedDistricts | null>(null);
  const [primaries, setPrimaries] = useState<OverlappingPrimaryCard[]>([]);
  const [saved, setSaved] = useState(false);

  return (
    <section className="border-b border-stone-200 px-4 py-5">
      <h2 className="text-sm font-semibold text-stone-900">Find Your Exact Ballot by Address</h2>
      <p className="mt-1 text-sm leading-6 text-stone-600">
        Resolve Open Civic Data divisions and list every overlapping primary on your home map.
      </p>
      <form
        className="mt-4 grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (pending) return;
          setPending(true);
          setError(null);
          void findExactBallotByAddress(address).then((result) => {
            setPending(false);
            if (result.error) {
              setError(result.error);
              return;
            }
            setResolved(result.resolved ?? null);
            setPrimaries(result.primaries ?? []);
            setSaved(Boolean(result.saved));
            router.refresh();
          });
        }}
      >
        <label className="grid gap-2 text-sm text-stone-600">
          Street address, city, or ZIP
          <input
            name="address"
            required
            minLength={3}
            maxLength={200}
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="4600 Mueller Blvd, Austin, TX 78723"
            className="h-11 rounded-lg border border-stone-300 bg-white px-3 text-stone-900 outline-none placeholder:text-stone-400 focus-visible:ring-2 focus-visible:ring-gold/60"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-10 w-fit items-center justify-center rounded-md bg-gold-strong px-4 text-[11px] font-semibold uppercase tracking-widest text-stone-900 disabled:opacity-50"
        >
          {pending ? "Resolving…" : "Find my ballot"}
        </button>
      </form>
      {error ? <p className="mt-3 text-sm text-stone-600">{error}</p> : null}
      {resolved ? (
        <p className="mt-3 text-xs uppercase tracking-widest text-stone-500">
          {resolved.ocdIds.length} OCD divisions · {resolved.source === "google_civic" ? "Google Civic" : "Austin fallback"}
          {saved ? " · saved to profile" : signedIn ? "" : " · sign in to save"}
        </p>
      ) : null}
      {primaries.length > 0 ? (
        <ul className="mt-4 grid gap-3">
          {primaries.map((race) => (
            <li key={race.id} className="rounded-xl border border-amber-500/30 bg-white px-4 py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={race.hubHref} className="text-sm font-semibold text-stone-900 hover:text-amber-800">
                    {race.title}
                  </Link>
                  <p className="mt-1 text-[11px] uppercase tracking-widest text-stone-500">{race.ocdId}</p>
                </div>
                {race.match != null ? (
                  <GeneralOutlookBadge match={race.match} tier={race.outlookTier} winRange={race.winRange} />
                ) : (
                  <p className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600">
                    {race.outlookTier
                      ? `${race.outlookTier}${race.winRange ? ` (${race.winRange})` : ""}`
                      : "Calibrate for Match %"}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      {!signedIn ? (
        <p className="mt-4 text-sm text-stone-600">
          <Link href="/login?next=/ballot" className="text-amber-800">
            Sign in
          </Link>{" "}
          to save these divisions on your profile.
        </p>
      ) : null}
    </section>
  );
}
