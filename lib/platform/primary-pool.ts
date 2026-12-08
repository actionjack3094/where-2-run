import { formatUsd } from "@/lib/pledges";
import { splitBacking } from "@/lib/pledges/backing";

export type PoolSplit = { first: number; second: number; third: number };

export type PoolContender = {
  userId: string;
  name: string;
  civicStanding: number;
};

export type PoolProjection = {
  place: 1 | 2 | 3;
  label: string;
  sharePct: number;
  amountCents: number;
  contender: PoolContender | null;
};

export const PRIMARY_POOL_UNLOCK_NOTE =
  "Conditional escrow protects donors: dollars unlock only after verified ballot filing before the deadline. Until then the pool is a progress bar, not a spendable war chest. Arena Rank stays insulated from every pledge.";

export function defaultPoolSplit(): PoolSplit {
  return { first: 60, second: 25, third: 15 };
}

export function parsePoolSplit(value: unknown): PoolSplit {
  if (!value || typeof value !== "object") return defaultPoolSplit();
  const row = value as Record<string, unknown>;
  const first = Number(row["1st"] ?? row.first ?? 60);
  const second = Number(row["2nd"] ?? row.second ?? 25);
  const third = Number(row["3rd"] ?? row.third ?? 15);
  if (![first, second, third].every((n) => Number.isFinite(n) && n >= 0)) return defaultPoolSplit();
  return { first, second, third };
}

export function formatCents(cents: number) {
  return formatUsd(cents / 100);
}

export function poolProgress(poolTotalCents: number, filingFeeCents: number) {
  const fee = Math.max(0, filingFeeCents);
  const total = Math.max(0, poolTotalCents);
  if (fee <= 0) return { percent: 0, remainingCents: 0 };
  return {
    percent: Math.min(100, (total / fee) * 100),
    remainingCents: Math.max(0, fee - total),
  };
}

export function projectPoolPayouts(
  poolTotalCents: number,
  split: PoolSplit,
  contenders: PoolContender[],
): PoolProjection[] {
  const ranked = [...contenders].sort((a, b) => b.civicStanding - a.civicStanding).slice(0, 3);
  const shares: Array<{ place: 1 | 2 | 3; label: string; sharePct: number }> = [
    { place: 1, label: "1st place (60%)", sharePct: split.first },
    { place: 2, label: "2nd place (25%)", sharePct: split.second },
    { place: 3, label: "3rd place (15%)", sharePct: split.third },
  ];
  return shares.map((share, index) => ({
    ...share,
    label: `${share.place === 1 ? "1st" : share.place === 2 ? "2nd" : "3rd"} place (${share.sharePct}%)`,
    amountCents: Math.round((poolTotalCents * share.sharePct) / 100),
    contender: ranked[index] ?? null,
  }));
}

export function fundingMixLabel(grassrootsCents: number, pacCents: number) {
  const split = splitBacking(grassrootsCents, pacCents);
  if (split.total === 0) return { grassrootsPct: 100, pacPct: 0, label: "100% Grassroots · 0% PAC" };
  const grassrootsPct = Math.round(split.grassrootsShare * 100);
  const pacPct = 100 - grassrootsPct;
  return {
    grassrootsPct,
    pacPct,
    label: `${grassrootsPct}% Grassroots · ${pacPct}% PAC`,
  };
}

export function statutoryFilingBenchmark(level: string | null | undefined, officeName: string | null | undefined) {
  const office = (officeName ?? "").toLowerCase();
  if (office.includes("senate")) return 500_000;
  if (office.includes("house") && (level === "federal" || office.includes("u.s."))) return 312_500;
  if (office.includes("state house") || office.includes("house of representatives")) return 75_000;
  if (office.includes("council")) return 50_000;
  return 312_500;
}
