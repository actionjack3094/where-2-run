"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FourQuadrantMap } from "@/components/scout/FourQuadrantMap";
import { matchedOfficeLabel } from "@/lib/elections/matched";
import { rankScoutMatches, type ScoutPrimaryInput } from "@/lib/platform/candidate-match";
import { partyLabel } from "@/lib/platform/types";
import { cn } from "@/lib/utils";

function shortSource(source: string | null) {
  if (!source) return null;
  if (source.startsWith("dime")) return "DIME CFscore";
  if (source.startsWith("research_seed")) return "Research seed";
  if (source.startsWith("legacy")) return "Legacy baseline";
  return source.length > 28 ? `${source.slice(0, 26)}…` : source;
}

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

  const liveCount = primaries.length;
  const researched = primaries.filter((row) => Boolean(row.ideologySource)).length;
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
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-800">
            Step B · Ranked primary matches
          </p>
          <h2 className="mt-2 font-display text-2xl text-stone-900">WHERE you can run</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-stone-600">
            Ranked ~60% ideological fit (distance to party centroid) + ~40% electoral viability.
            Incumbency is a badge only — never a ranking penalty.
          </p>
          <p className="mt-2 text-[11px] uppercase tracking-widest text-stone-500">
            Live Supabase · {liveCount} primaries
            {researched > 0 ? ` · ${researched} researched centroids` : ""}
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            onClick={() => setNational(false)}
            className={cn(
              "civic-touch w-full rounded-full px-4 text-[11px] font-semibold uppercase tracking-widest sm:w-auto",
              !national ? "bg-gold-strong text-stone-900" : "border border-stone-300 text-stone-700",
            )}
          >
            Eligible Districts
          </button>
          <button
            type="button"
            onClick={() => setNational(true)}
            className={cn(
              "civic-touch w-full rounded-full px-4 text-[11px] font-semibold uppercase tracking-widest sm:w-auto",
              national ? "bg-gold-strong text-stone-900" : "border border-stone-300 text-stone-700",
            )}
          >
            National Best Fit
          </button>
        </div>
      </div>

      <div className="grid gap-4">
        <FourQuadrantMap
          dots={mapDots}
          caption={
            focus
              ? `Top match · ${matchedOfficeLabel(focus)} (both party centroids)`
              : "Calibrate to plot your dot against live primary centroids."
          }
        />
        <p className="text-sm leading-6 text-stone-600">
          Party is inferred from fit, never asked upfront. Open a race below to inspect the hub.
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
                  Open primary
                </Link>
              </div>
              <div className="mt-3 flex max-w-full flex-wrap gap-2">
                {race.lanes.map((lane) => (
                  <span key={lane.slug} className="civic-badge max-w-full break-words">
                    {partyLabel(lane.party)} ({lane.x.toFixed(2)}, {lane.y.toFixed(2)})
                  </span>
                ))}
                {race.isOpenSeat ? <span className="civic-badge">Open Seat</span> : null}
                {race.uncontestedLastCycle ? (
                  <span className="civic-badge">Uncontested Last Cycle</span>
                ) : null}
                {race.incumbentDrift ? <span className="civic-badge">Incumbent Drift</span> : null}
                {shortSource(race.bestLane.ideologySource) ? (
                  <span className="civic-badge">{shortSource(race.bestLane.ideologySource)}</span>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
