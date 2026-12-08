"use client";

import { useState } from "react";
import Link from "next/link";
import { GeneralOutlookBadge } from "@/components/platform/GeneralOutlookBadge";
import { DEMO_AUSTIN_ZIP } from "@/lib/demo-tour";
import { LENA_CANDIDATE_HREF } from "@/lib/tx10-spine";

const DEMO_ZIPS = new Set(["78701", DEMO_AUSTIN_ZIP, "78723", "78756"]);

const PREVIEW_RACES = [
  {
    href: "/elections/tx-10-dem",
    title: "TX-10 U.S. House · Democratic Primary",
    match: 78,
    tier: "Competitive" as const,
    winRange: "42–48%",
  },
  {
    href: "/elections/TX?tier=federal",
    title: "TX U.S. Senate · Democratic Primary",
    match: 64,
    tier: "Longshot" as const,
    winRange: "28–35%",
  },
  {
    href: "/elections/TX?tier=state",
    title: "State House 49 · Democratic Primary",
    match: 84,
    tier: "Strong Favorite" as const,
    winRange: "54–61%",
  },
  {
    href: "/elections/TX?tier=local",
    title: "Austin City Council 9",
    match: 81,
    tier: "Strong Favorite" as const,
    winRange: "52–58%",
  },
];

export function LocalBallot({ className = "px-4 py-8" }: { className?: string }) {
  const [zip, setZip] = useState(DEMO_AUSTIN_ZIP);
  const [unlocked, setUnlocked] = useState(DEMO_AUSTIN_ZIP);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const next = zip.trim().slice(0, 5);
    if (/^\d{5}$/.test(next)) setUnlocked(next);
  }

  const preview = DEMO_ZIPS.has(unlocked);

  return (
    <section className={className}>
      <form className="flex flex-col gap-3" onSubmit={submit}>
        <label className="grid gap-2 text-sm text-stone-600">
          ZIP code
          <input
            name="zip"
            inputMode="numeric"
            autoComplete="postal-code"
            minLength={5}
            maxLength={10}
            placeholder="e.g., 78731"
            value={zip}
            onChange={(event) => setZip(event.target.value)}
            className="h-11 max-w-[12rem] rounded-lg border border-stone-300 bg-white px-3 text-stone-900 outline-none placeholder:text-stone-400 focus-visible:ring-2 focus-visible:ring-gold/60"
          />
        </label>
        <button
          type="submit"
          className="civic-touch inline-flex w-full items-center justify-center rounded-md bg-gold-strong px-4 text-[11px] font-semibold uppercase tracking-widest text-stone-900 sm:w-fit"
        >
          Unlock local ballot
        </button>
      </form>
      {preview ? (
        <ul className="mt-6 grid gap-3">
          {PREVIEW_RACES.map((race) => (
            <li key={race.href + race.title} className="civic-card !p-4">
              <Link href={race.href} className="text-sm font-semibold text-stone-900 hover:text-amber-800">
                {race.title}
              </Link>
              <div className="mt-3">
                <GeneralOutlookBadge match={race.match} tier={race.tier} winRange={race.winRange} />
              </div>
              {race.href.includes("tx-10") ? (
                <Link href={LENA_CANDIDATE_HREF} className="mt-3 block text-sm text-amber-800">
                  Lena Ortiz · #2 Contender
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="civic-empty mt-6 !px-0 !text-left">
          No preview ballot is filed for {unlocked}. Try Austin ZIP {DEMO_AUSTIN_ZIP}.
        </p>
      )}
    </section>
  );
}
