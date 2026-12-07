"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GuestMatches } from "@/app/elections/guest-matches";
import { GeneralOutlookBadge } from "@/components/platform/GeneralOutlookBadge";
import type { MatchedPrimaryCard } from "@/lib/elections/hub-types";
import { formatCents } from "@/lib/platform/primary-pool";
import { cn } from "@/lib/utils";

type SortKey = "match" | "win" | "pool";

export function MatchedPanel({
  feed,
}: {
  feed: { calibrated: boolean; notice: string | null; races: MatchedPrimaryCard[]; guest?: boolean };
}) {
  const [sort, setSort] = useState<SortKey>("match");
  const races = useMemo(() => {
    const rows = [...feed.races];
    if (sort === "win") rows.sort((a, b) => b.winOdds - a.winOdds || b.match - a.match);
    else if (sort === "pool") rows.sort((a, b) => b.poolTotalCents - a.poolTotalCents || b.match - a.match);
    else rows.sort((a, b) => b.match - a.match);
    return rows;
  }, [feed.races, sort]);

  return (
    <section className="mt-8" aria-labelledby="matched-primaries-heading">
      <header>
        <h1 id="matched-primaries-heading" className="font-display text-3xl font-semibold tracking-tight text-stone-900">
          Matched Primaries
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-stone-600">
          Ranked by Euclidean alignment with your vector. A district debate moves In-District Resonance.
        </p>
      </header>
      {feed.notice ? <p className="mt-6 text-sm leading-6 text-stone-600">{feed.notice}</p> : null}
      {!feed.calibrated && !feed.notice ? (
        <article className="mt-8 rounded-2xl border border-amber-500/40 bg-white px-6 py-8">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-stone-900">
            Calibrate your political compass to unlock your matched primaries
          </h2>
          <Link
            href="/townhall"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-md bg-stone-900 px-5 text-[11px] font-semibold uppercase tracking-widest text-stone-50"
          >
            Start calibration
          </Link>
        </article>
      ) : null}
      {feed.calibrated && !feed.guest && feed.races.length === 0 && !feed.notice ? (
        <p className="mt-8 text-sm leading-6 text-stone-600">No open primaries are on the board yet.</p>
      ) : null}
      {feed.guest ? <GuestMatches /> : null}
      {!feed.guest && races.length > 0 ? (
        <>
          <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Sort matched primaries">
            {(
              [
                { id: "match" as const, label: "Best Policy Match" },
                { id: "win" as const, label: "Highest Win Odds" },
                { id: "pool" as const, label: "Largest Primary Pool" },
              ] as const
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={sort === option.id}
                onClick={() => setSort(option.id)}
                className={cn(
                  "inline-flex h-9 items-center justify-center rounded-full px-4 text-[11px] font-medium uppercase tracking-widest",
                  sort === option.id
                    ? "bg-gold-strong text-stone-900"
                    : "border border-amber-500/40 text-stone-600 hover:border-amber-600",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
          <ul className="mt-6 grid gap-4">
            {races.map((race) => (
              <li key={race.id} className="rounded-2xl border border-amber-500/30 bg-white px-5 py-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold text-stone-900">{race.title}</h2>
                  <GeneralOutlookBadge match={race.match} tier={race.outlookTier} winRange={race.winRange} />
                </div>
                {race.poolTotalCents > 0 ? (
                  <p className="mt-3 text-xs font-medium uppercase tracking-widest text-stone-500">
                    Primary pool {formatCents(race.poolTotalCents)}
                  </p>
                ) : null}
                <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
                  Constituent agenda
                </p>
                <p className="mt-2 text-sm leading-6 text-stone-800">{race.question}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href={race.floorHref}
                    className="inline-flex h-10 items-center justify-center rounded-md bg-amber-600 px-4 text-[11px] font-semibold uppercase tracking-widest text-white shadow-sm transition hover:bg-amber-700"
                  >
                    Take the Floor
                  </Link>
                  <Link
                    href={race.campaignHref}
                    className="inline-flex h-10 items-center justify-center rounded-md border border-stone-300 px-4 text-[11px] font-semibold uppercase tracking-widest text-stone-800 hover:border-amber-600"
                  >
                    Explore Running
                  </Link>
                  {race.primarySlug ? (
                    <Link
                      href={`/elections/${race.primarySlug}`}
                      className="inline-flex h-10 items-center justify-center rounded-md border border-amber-500/40 px-4 text-[11px] font-semibold uppercase tracking-widest text-amber-900"
                    >
                      Primary Hub
                    </Link>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
