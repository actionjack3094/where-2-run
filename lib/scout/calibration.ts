/** Anonymous prospective-candidate calibration (local until they sign in). */

export const SCOUT_COORD_KEY = "where2run:scout-coordinates";

export type ScoutCoordinate = {
  x: number;
  y: number;
  savedAt: string;
};

/** Economic X: -1 Redistribution → +1 Free-Market */
export const ECONOMIC_OPTIONS = [
  {
    id: "econ-left",
    label: "Public investment & redistribution should lead.",
    score: -1,
  },
  {
    id: "econ-lean-left",
    label: "Targeted public spending with progressive taxes.",
    score: -0.4,
  },
  {
    id: "econ-lean-right",
    label: "Trim regulation and keep taxes competitive.",
    score: 0.4,
  },
  {
    id: "econ-right",
    label: "Free-market deregulation first.",
    score: 1,
  },
] as const;

/** Social & Governance Y: -1 Progressive/Reformist → +1 Traditional/Institutional */
export const SOCIAL_OPTIONS = [
  {
    id: "soc-prog",
    label: "Progressive reform of institutions and civil rights.",
    score: -1,
  },
  {
    id: "soc-lean-prog",
    label: "Reform where needed; keep core institutions.",
    score: -0.4,
  },
  {
    id: "soc-lean-trad",
    label: "Prefer continuity and institutional norms.",
    score: 0.4,
  },
  {
    id: "soc-trad",
    label: "Traditional / institutional defaults nationally.",
    score: 1,
  },
] as const;

export const SCOUT_QUESTIONS = [
  {
    id: "economic",
    axis: "x" as const,
    topic: "Economic",
    prompt: "Where should the state sit in the economy?",
    options: ECONOMIC_OPTIONS,
  },
  {
    id: "social",
    axis: "y" as const,
    topic: "Social & Governance",
    prompt: "How should law treat tradition vs. reform?",
    options: SOCIAL_OPTIONS,
  },
] as const;

export function readScoutCoordinate(): ScoutCoordinate | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SCOUT_COORD_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ScoutCoordinate;
    if (!Number.isFinite(parsed.x) || !Number.isFinite(parsed.y)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeScoutCoordinate(x: number, y: number) {
  const payload: ScoutCoordinate = { x, y, savedAt: new Date().toISOString() };
  window.localStorage.setItem(SCOUT_COORD_KEY, JSON.stringify(payload));
  window.dispatchEvent(new Event("where2run:scout-coord"));
  return payload;
}
