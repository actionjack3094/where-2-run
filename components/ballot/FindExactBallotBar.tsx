"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  findExactBallotByAddress,
  type OverlappingPrimaryCard,
} from "@/lib/actions/ballot-districts";
import { GeneralOutlookBadge } from "@/components/platform/GeneralOutlookBadge";
import { useToast } from "@/components/ui/toast-host";
import { DEMO_AUSTIN_ADDRESS, DEMO_AUSTIN_ZIP } from "@/lib/demo-tour";
import type { ResolvedDistricts } from "@/lib/civic/resolve-districts";

export function FindExactBallotBar({
  signedIn,
  initialAddress = "78701 Austin, TX",
}: {
  signedIn: boolean;
  initialAddress?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const demo = searchParams.get("demo") === "1";
  const zipParam = searchParams.get("zip");
  const seededAddress =
    demo || zipParam === DEMO_AUSTIN_ZIP ? DEMO_AUSTIN_ADDRESS : initialAddress;
  const [address, setAddress] = useState(seededAddress);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resolved, setResolved] = useState<ResolvedDistricts | null>(null);
  const [primaries, setPrimaries] = useState<OverlappingPrimaryCard[]>([]);
  const [saved, setSaved] = useState(false);
  const autoRan = useRef(false);

  function resolve(nextAddress: string, { announce }: { announce?: boolean } = {}) {
    if (pending) return;
    setPending(true);
    setError(null);
    void findExactBallotByAddress(nextAddress).then((result) => {
      setPending(false);
      if (result.error) {
        setError(result.error);
        return;
      }
      setResolved(result.resolved ?? null);
      setPrimaries(result.primaries ?? []);
      setSaved(Boolean(result.saved));
      if (announce) {
        const count = result.primaries?.length ?? 0;
        toast(
          count > 0
            ? `Found ${count} overlapping primaries for ${nextAddress.includes("78731") ? "Austin 78731" : "your address"}.`
            : "Ballot map resolved.",
        );
      }
      router.refresh();
    });
  }

  useEffect(() => {
    if (!demo || autoRan.current) return;
    autoRan.current = true;
    setAddress(DEMO_AUSTIN_ADDRESS);
    resolve(DEMO_AUSTIN_ADDRESS, { announce: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one-shot demo seed
  }, [demo]);

  return (
    <section className="border-b border-stone-200 px-4 py-5">
      <h2 className="text-sm font-semibold text-stone-900">Find your exact ballot</h2>
      <p className="mt-1 text-sm leading-6 text-stone-600">
        Enter a street address or ZIP. We map every overlapping primary on your home districts — with
        Match % and General Outlook when your ideology is calibrated.
      </p>
      <form
        className="mt-4 grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          resolve(address, { announce: true });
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
            placeholder="78731 Austin, TX"
            className="h-11 rounded-lg border border-stone-300 bg-white px-3 text-stone-900 outline-none placeholder:text-stone-400 focus-visible:ring-2 focus-visible:ring-gold/60"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="civic-touch inline-flex w-full items-center justify-center rounded-md bg-gold-strong px-4 text-[11px] font-semibold uppercase tracking-widest text-stone-900 disabled:opacity-50 sm:w-fit"
        >
          {pending ? "Finding…" : "Find my ballot"}
        </button>
      </form>
      {error ? <p className="mt-3 text-sm text-stone-600">{error}</p> : null}
      {resolved ? (
        <p className="mt-3 text-xs uppercase tracking-widest text-stone-500">
          {resolved.ocdIds.length} home districts mapped
          {resolved.source === "google_civic" ? " · live civic lookup" : " · Austin demo map"}
          {saved ? " · saved to profile" : signedIn ? "" : " · sign in to save"}
        </p>
      ) : null}
      {primaries.length > 0 ? (
        <ul className="mt-4 grid gap-3">
          {primaries.map((race) => (
            <li key={race.id} className="civic-card !p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <Link href={race.hubHref} className="text-sm font-semibold text-stone-900 hover:text-amber-800">
                    {race.title}
                  </Link>
                  <p className="mt-1 break-all text-[11px] uppercase tracking-widest text-stone-500">
                    {race.ocdId}
                  </p>
                </div>
                {race.match != null ? (
                  <GeneralOutlookBadge match={race.match} tier={race.outlookTier} winRange={race.winRange} />
                ) : (
                  <p className="civic-badge bg-stone-100 text-stone-700">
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
          to save these districts on your profile.
        </p>
      ) : null}
    </section>
  );
}
