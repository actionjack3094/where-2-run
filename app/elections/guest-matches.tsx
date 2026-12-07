"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GeneralOutlookBadge } from "@/components/platform/GeneralOutlookBadge";
import type { GeneralOutlookTier } from "@/lib/platform/outlook";
import { formatCents } from "@/lib/platform/primary-pool";
import { cn } from "@/lib/utils";

type SortKey = "match" | "win" | "pool";

const MATCHES = [
  {
    rank: 1,
    title: "U.S. House · TX-10 Democratic Primary",
    match: 92,
    tier: "Tier 1 Contender · 1,340 AR entry line",
    feeCap: "$3,125 statutory filing fee cap",
    detail: "Interactive deep-dive arena with live Agenda Queue, Voter Q&A, and the Lena Ortiz rebuttal demo.",
    href: "/elections/tx-10-dem",
    featured: true,
    outlookTier: "Longshot" as GeneralOutlookTier,
    winRange: "~10–20%",
    winOdds: 15,
    poolTotalCents: 281250,
  },
  {
    rank: 2,
    title: "Texas State House · District 49 Democratic Primary",
    match: 84,
    tier: "Tier 2 Challenger · 1,180 AR",
    feeCap: "$750 statutory filing fee cap",
    detail: "Austin-to-Travis County overlap lane with its own stance queue and a lighter filing ceiling.",
    href: "/elections/tx-hd-49-dem",
    featured: false,
    outlookTier: "Strong Favorite" as GeneralOutlookTier,
    winRange: "~75–85%",
    winOdds: 80,
    poolTotalCents: 67500,
  },
  {
    rank: 3,
    title: "Austin City Council · District 9 Nonpartisan Race",
    match: 79,
    tier: "Tier 3 Prospect · 1,000 AR",
    feeCap: "$500 statutory filing fee cap",
    detail: "City-scale Austin lane for local housing, transit, and school-bond trade-offs.",
    href: "/elections/austin-council-d9-dem",
    featured: false,
    outlookTier: "Competitive" as GeneralOutlookTier,
    winRange: "~45–55%",
    winOdds: 50,
    poolTotalCents: 45000,
  },
] as const;

export function guestMatchedFeed() {
  return { calibrated: true, notice: null, races: [], guest: true as const };
}

export function GuestMatches() {
  const [sort, setSort] = useState<SortKey>("match");
  const races = useMemo(() => {
    const rows = [...MATCHES];
    if (sort === "win") rows.sort((a, b) => b.winOdds - a.winOdds || b.match - a.match);
    else if (sort === "pool") rows.sort((a, b) => b.poolTotalCents - a.poolTotalCents || b.match - a.match);
    else rows.sort((a, b) => b.match - a.match);
    return rows;
  }, [sort]);

  return (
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
      <ol className="mt-6 grid gap-4">
        {races.map((race, index) => (
          <li key={race.href}>
            <Link
              href={race.href}
              className={`block rounded-2xl border bg-white px-5 py-5 hover:border-amber-400 ${
                race.featured ? "border-amber-500/60 shadow-sm" : "border-amber-200/70"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-lg font-semibold text-stone-900">
                    {index + 1}. {race.title}
                  </p>
                  {race.featured ? (
                    <p className="mt-2 inline-flex rounded-full border border-amber-500/50 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-amber-900">
                      Live Deep-Dive Arena
                    </p>
                  ) : null}
                </div>
                <GeneralOutlookBadge match={race.match} tier={race.outlookTier} winRange={race.winRange} />
              </div>
              <p className="mt-3 text-sm font-medium text-stone-900">{race.tier}</p>
              <p className="mt-1 text-sm text-stone-600">{race.feeCap}</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-widest text-stone-500">
                Primary pool {formatCents(race.poolTotalCents)}
              </p>
              <p className="mt-3 text-sm leading-6 text-stone-600">{race.detail}</p>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
