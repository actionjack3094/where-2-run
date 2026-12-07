export type GeneralOutlookTier = "Longshot" | "Competitive" | "Strong Favorite";

export type PrimaryOutlook = {
  partisanLean: string | null;
  incumbentStatus: string | null;
  tier: GeneralOutlookTier | null;
  winRange: string | null;
  /** Midpoint of win range for sorting (0–100). */
  winOdds: number;
};

export const GENERAL_OUTLOOK_TIP =
  "Historical district baseline using prior precinct returns & incumbency—not a live election forecast.";

export function parseWinRangeMidpoint(range: string | null | undefined): number {
  if (!range) return 0;
  const matches = [...range.matchAll(/(\d+(?:\.\d+)?)/g)].map((m) => Number(m[1]));
  if (matches.length === 0) return 0;
  if (matches.length === 1) return matches[0];
  return (matches[0] + matches[1]) / 2;
}

export function normalizeOutlookTier(value: string | null | undefined): GeneralOutlookTier | null {
  if (value === "Longshot" || value === "Competitive" || value === "Strong Favorite") return value;
  return null;
}

export function formatOutlookBadge(tier: GeneralOutlookTier | null, winRange: string | null) {
  if (!tier) return null;
  return winRange ? `${tier} (${winRange})` : tier;
}

export function outlookFromPrimary(row: {
  partisan_lean?: string | null;
  incumbent_status?: string | null;
  general_outlook_tier?: string | null;
  general_win_range?: string | null;
}): PrimaryOutlook {
  const tier = normalizeOutlookTier(row.general_outlook_tier);
  const winRange = row.general_win_range?.trim() || null;
  return {
    partisanLean: row.partisan_lean?.trim() || null,
    incumbentStatus: row.incumbent_status?.trim() || null,
    tier,
    winRange,
    winOdds: parseWinRangeMidpoint(winRange),
  };
}
