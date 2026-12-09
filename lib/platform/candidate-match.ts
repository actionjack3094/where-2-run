import { euclidean, type AxisPoint } from "@/lib/platform/scoring";

/** Prospective-candidate ranking: ~60% ideological fit + ~40% electoral viability. */
export const FIT_WEIGHT = 0.6;
export const VIABILITY_WEIGHT = 0.4;

const PLANE_SPAN = Math.sqrt(8);

export function fitPercentFromDistance(distance: number) {
  if (!Number.isFinite(distance) || distance < 0) return 0;
  const ratio = 1 - distance / PLANE_SPAN;
  return Math.round(Math.min(100, Math.max(0, ratio * 100)));
}

export type PartyCentroid = {
  party: "democrat" | "republican" | string;
  slug: string;
  primaryId: string;
  x: number;
  y: number;
  ideologySource: string | null;
};

export type ScoutDistrictMatch = {
  generalSlug: string;
  officeName: string;
  state: string;
  district: string | null;
  ocdId: string;
  level: string;
  /** Best-fitting party lane for this candidate (party-agnostic pick). */
  bestLane: PartyCentroid;
  /** Both major-party centroids for the 4-quadrant map. */
  lanes: PartyCentroid[];
  distance: number;
  fitPercent: number;
  viabilityScore: number;
  compositeScore: number;
  isOpenSeat: boolean;
  uncontestedLastCycle: boolean;
  incumbentDrift: boolean;
  incumbentCfscore: number | null;
};

export type ScoutPrimaryInput = {
  id: string;
  party: string;
  officeName: string;
  state: string;
  district: string | null;
  slug: string;
  generalSlug: string;
  ocdId: string;
  level: string;
  ideologyX: number;
  ideologyY: number;
  ideologySource: string | null;
  electoralViabilityScore: number | null;
  incumbentCfscore: number | null;
  isOpenSeat: boolean;
  uncontestedLastCycle: boolean;
  incumbentDrift: boolean;
  status: string;
};

function active(status: string) {
  const value = status.trim().toLowerCase();
  return value === "" || value === "active";
}

export function compositeMatchScore(fitPercent: number, viabilityScore: number) {
  const fit = Math.min(100, Math.max(0, fitPercent));
  const viability = Math.min(100, Math.max(0, viabilityScore));
  return Math.round(FIT_WEIGHT * fit + VIABILITY_WEIGHT * viability);
}

/**
 * Rank districts for a prospective candidate.
 * Shows both party centroids; ranking uses the closer lane's fit.
 * Incumbency badges never change the score.
 */
export function rankScoutMatches(
  primaries: ScoutPrimaryInput[],
  candidate: AxisPoint,
  limit = 24,
): ScoutDistrictMatch[] {
  const byGeneral = new Map<string, ScoutPrimaryInput[]>();
  for (const row of primaries) {
    if (!active(row.status)) continue;
    const key = row.generalSlug.trim();
    if (!key) continue;
    const list = byGeneral.get(key) ?? [];
    list.push(row);
    byGeneral.set(key, list);
  }

  const ranked: ScoutDistrictMatch[] = [];
  for (const [generalSlug, rows] of byGeneral) {
    const lanes: PartyCentroid[] = rows.map((row) => ({
      party: row.party,
      slug: row.slug,
      primaryId: row.id,
      x: row.ideologyX,
      y: row.ideologyY,
      ideologySource: row.ideologySource,
    }));
    if (lanes.length === 0) continue;

    let best = lanes[0]!;
    let bestDistance = euclidean(candidate, { x: best.x, y: best.y });
    for (const lane of lanes.slice(1)) {
      const distance = euclidean(candidate, { x: lane.x, y: lane.y });
      if (distance < bestDistance) {
        best = lane;
        bestDistance = distance;
      }
    }

    const head = rows[0]!;
    const viability =
      rows.reduce((sum, row) => sum + (row.electoralViabilityScore ?? 50), 0) / rows.length;
    const fitPercent = fitPercentFromDistance(bestDistance);
    ranked.push({
      generalSlug,
      officeName: head.officeName,
      state: head.state,
      district: head.district,
      ocdId: head.ocdId,
      level: head.level,
      bestLane: best,
      lanes,
      distance: bestDistance,
      fitPercent,
      viabilityScore: Math.round(viability),
      compositeScore: compositeMatchScore(fitPercent, viability),
      isOpenSeat: rows.some((row) => row.isOpenSeat),
      uncontestedLastCycle: rows.some((row) => row.uncontestedLastCycle),
      incumbentDrift: rows.some((row) => row.incumbentDrift),
      incumbentCfscore:
        rows.find((row) => row.incumbentCfscore != null)?.incumbentCfscore ?? null,
    });
  }

  return ranked
    .sort(
      (left, right) =>
        right.compositeScore - left.compositeScore ||
        right.fitPercent - left.fitPercent ||
        left.officeName.localeCompare(right.officeName),
    )
    .slice(0, limit);
}
