"use client";

import { useEffect, useState } from "react";
import { ScoutCalibration } from "@/components/scout/ScoutCalibration";
import { ScoutMatchBoard } from "@/components/scout/ScoutMatchBoard";
import { readScoutCoordinate } from "@/lib/scout/calibration";
import type { ScoutPrimaryInput } from "@/lib/platform/candidate-match";

export function ScoutExperience({
  primaries,
  homeOcdIds,
  homeState,
  profilePoint,
}: {
  primaries: ScoutPrimaryInput[];
  homeOcdIds: string[];
  homeState: string | null;
  profilePoint: { x: number; y: number } | null;
}) {
  const [point, setPoint] = useState<{ x: number; y: number } | null>(profilePoint);

  useEffect(() => {
    if (profilePoint) {
      setPoint(profilePoint);
      return;
    }
    setPoint(readScoutCoordinate());
  }, [profilePoint]);

  if (!point) {
    return (
      <div className="mt-8">
        <ScoutCalibration onComplete={(next) => setPoint({ x: next.x, y: next.y })} />
      </div>
    );
  }

  return (
    <div className="mt-8">
      <p className="rounded-xl border border-amber-500/30 bg-amber-50/70 px-4 py-3 text-sm leading-6 text-stone-700">
        Your scout coordinates: ({point.x.toFixed(2)}, {point.y.toFixed(2)}). Recalibrate anytime — we
        still will not ask you to pick a party.
        <button
          type="button"
          className="ml-2 text-amber-900 underline"
          onClick={() => setPoint(null)}
        >
          Recalibrate
        </button>
      </p>
      <ScoutMatchBoard
        candidate={point}
        primaries={primaries}
        homeOcdIds={homeOcdIds}
        homeState={homeState}
      />
    </div>
  );
}
