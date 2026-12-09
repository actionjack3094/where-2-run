"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FourQuadrantMap } from "@/components/scout/FourQuadrantMap";
import { matchedOfficeLabel } from "@/lib/elections/matched";
import { rankScoutMatches, type ScoutPrimaryInput } from "@/lib/platform/candidate-match";
import { partyLabel } from "@/lib/platform/types";
import { cn } from "@/lib/utils";

function inEligible(
  row: ScoutPrimaryInput,
  home: { ocdIds: string[]; state: string | null },
) {
  if (home.ocdIds.length === 0 && !home.state) return true;
  const ocd = row.ocdId.toLowerCase();
  if (home.ocdIds.some((id) => ocd === id.toLowerCase() || ocd.startsWith(`${id.toLowerCase()}/`))) {
    return true;
  }
  if (home.state && row.state.toUpperCase() === home.state.toUpperCase()) {
    return row.level !== "local" || home.ocdIds.length === 0;
  }
  return false;
}

export function ScoutMatchBoard({
  candidate,
  primaries,
  homeOcdIds,
  homeState,
}: {
  candidate: { x: number; y: number };
  primaries: ScoutPrimaryInput[];
  homeOcdIds: string[];
  homeState: string | null;
}) {
  const [national, setNational] = useState(homeOcdIds.length === 0 && !homeState);
  const home = { ocdIds: homeOcdIds, state: homeState };

  const ranked = useMemo(() => {
    const pool = national
      ? primaries
      : primaries.filter((row) => inEligible(row, home));
    return rankScoutMatches(pool, candidate, 20);
  }, [candidate, homeOcdIds, homeState, national, primaries]);

  const focus = ranked[0];
  const mapDots = [
    { id: "you", x: candidate.x, y: candidate.y, label: "You", tone: "you" as const },
    ...(focus?.lanes.map((lane) => ({
      id: lane.slug,
      x: lane.x,
      y: lane.y,
      label: `${partyLabel(lane.party)} · ${focus.officeName}`,
      tone: (lane.party === "democrat" ? "dem" : lane.party === "republican" ? "rep" : "other") as
        | "dem"
        | "rep"
        | "other",
    })) ?? []),
  ];

  return (
    <section className="mt-8 grid gap-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-800">
            Step B · Ranked primary matches
          </p>
          <h2 className="mt-2 font-display text-2xl text-stone-900">WHERE you can run</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-stone-600">
            Ranked ~60% ideological fit (distance to party centroid) + ~40% electoral viability.
            Incumbency is a badge only — never a ranking penalty.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setNational(false)}
            className={cn(
              "civic-touch rounded-full px-4 text-[11px] font-semibold uppercase tracking-widest",
              !national ? "bg-gold-strong text-stone-900" : "border border-stone-300 text-stone-700",
            )}
          >
            Eligible Districts
          </button>
          <button
            type="button"
            onClick={() => setNational(true)}
            className={cn(
              "civic-touch rounded-full px-4 text-[11px] font-semibold uppercase tracking-widest",
              national ? "bg-gold-strong text-stone-900" : "border border-stone-300 text-stone-700",
            )}
          >
            National Best Fit
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,18rem)_1fr]">
        <FourQuadrantMap dots={mapDots} />
        <p className="text-sm leading-6 text-stone-600 lg:pt-8">
          Your dot vs. both major-party centroids
          {focus ? ` for ${matchedOfficeLabel(focus)}` : ""}. Switch races below to inspect other
          districts — party is inferred from fit, never asked upfront.
        </p>
      </div>

      {ranked.length === 0 ? (
        <p className="civic-empty">
          No eligible primaries yet. Try National Best Fit or add a home address on onboarding.
        </p>
      ) : (
        <ul className="grid gap-4">
          {ranked.map((race) => (
            <li key={race.generalSlug} className="civic-card !p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold text-stone-900">{matchedOfficeLabel(race)}</h3>
                  <p className="mt-1 text-sm text-stone-600">
                    Best lane · {partyLabel(race.bestLane.party)} primary · {race.fitPercent}% fit ·{" "}
                    {race.viabilityScore} viability · score {race.compositeScore}
                  </p>
                </div>
                <Link
                  href={`/elections/${race.bestLane.slug}`}
                  className="civic-touch inline-flex items-center justify-center rounded-md bg-stone-900 px-4 text-[11px] font-semibold uppercase tracking-widest text-stone-50"
                >
                  Scout primary
                </Link>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {race.lanes.map((lane) => (
                  <span key={lane.slug} className="civic-badge">
                    {partyLabel(lane.party)} ({lane.x.toFixed(2)}, {lane.y.toFixed(2)})
                  </span>
                ))}
                {race.isOpenSeat ? <span className="civic-badge">Open Seat</span> : null}
                {race.uncontestedLastCycle ? (
                  <span className="civic-badge">Uncontested Last Cycle</span>
                ) : null}
                {race.incumbentDrift ? <span className="civic-badge">Incumbent Drift</span> : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
