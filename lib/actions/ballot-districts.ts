"use server";

import { revalidatePath } from "next/cache";
import { requireActionUserId } from "@/lib/arena/auth";
import { matchPercentFromDistance } from "@/lib/ballot/fading";
import { resolveDistrictsFromAddress, type ResolvedDistricts } from "@/lib/civic/resolve-districts";
import { isMissingSchema } from "@/lib/db/schema-errors";
import { outlookFromPrimary, type GeneralOutlookTier } from "@/lib/platform/outlook";
import { euclidean } from "@/lib/platform/scoring";
import { loadProfile, platformAdmin } from "@/lib/platform/records";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export type OverlappingPrimaryCard = {
  id: string;
  slug: string;
  title: string;
  officeName: string;
  party: string;
  ocdId: string;
  match: number | null;
  outlookTier: GeneralOutlookTier | null;
  winRange: string | null;
  hubHref: string;
};

export type FindBallotResult = {
  error?: string;
  resolved?: ResolvedDistricts;
  primaries?: OverlappingPrimaryCard[];
  saved?: boolean;
};

function titleFor(row: {
  title?: string | null;
  office_name?: string | null;
  state?: string | null;
  district?: string | null;
  party?: string | null;
}) {
  if (row.title?.trim()) return row.title.trim();
  const seat = row.district ? `${row.state}-${row.district}` : row.state;
  const party =
    row.party === "republican" ? "Republican" : row.party === "nonpartisan" ? "Nonpartisan" : "Democratic";
  return `${row.office_name ?? "Primary"} · ${seat} ${party} Primary`;
}

export async function findExactBallotByAddress(addressOrZip: string): Promise<FindBallotResult> {
  if (!hasSupabaseEnv()) {
    return { error: "Supabase is not configured yet. Demo mode cannot save districts." };
  }

  let resolved: ResolvedDistricts;
  try {
    resolved = await resolveDistrictsFromAddress(addressOrZip);
  } catch (caught) {
    return { error: caught instanceof Error ? caught.message : "Could not resolve that address." };
  }

  const admin = platformAdmin();
  const userId = await requireActionUserId();
  let ideology: { x: number; y: number } | null = null;
  if (userId) {
    try {
      const profile = await loadProfile(admin, userId);
      if (profile?.ideology_x != null && profile.ideology_y != null) {
        ideology = { x: profile.ideology_x, y: profile.ideology_y };
      }
    } catch {
      ideology = null;
    }
  }

  const { data, error } = await admin
    .from("primaries")
    .select(
      "id, slug, title, office_name, state, district, party, ocd_id, baseline_x, baseline_y, general_outlook_tier, general_win_range, status",
    )
    .in("ocd_id", resolved.ocdIds)
    .neq("status", "frozen");
  if (error) {
    if (isMissingSchema(error)) {
      return { error: "Apply the platform architecture migration, then try again." };
    }
    return { error: error.message };
  }

  const primaries: OverlappingPrimaryCard[] = ((data ?? []) as Array<{
    id: string;
    slug: string;
    title: string | null;
    office_name: string;
    state: string;
    district: string | null;
    party: string;
    ocd_id: string;
    baseline_x: number;
    baseline_y: number;
    general_outlook_tier: string | null;
    general_win_range: string | null;
  }>)
    .map((row) => {
      const outlook = outlookFromPrimary(row);
      const match =
        ideology != null
          ? matchPercentFromDistance(
              euclidean(ideology, { x: Number(row.baseline_x), y: Number(row.baseline_y) }),
            )
          : null;
      return {
        id: row.id,
        slug: row.slug,
        title: titleFor(row),
        officeName: row.office_name,
        party: row.party,
        ocdId: row.ocd_id,
        match,
        outlookTier: outlook.tier,
        winRange: outlook.winRange,
        hubHref: `/elections/${row.slug}`,
      };
    })
    .sort((a, b) => (b.match ?? -1) - (a.match ?? -1));

  let saved = false;
  if (userId) {
    const now = new Date().toISOString();
    const basePatch = {
      ocd_ids: resolved.ocdIds,
      voting_zip_code: resolved.zip,
      updated_at: now,
    };
    const write = await admin
      .from("profiles")
      .update(
        resolved.districtCode
          ? { ...basePatch, district_code: resolved.districtCode }
          : basePatch,
      )
      .eq("id", userId);
    if (write.error && !isMissingSchema(write.error) && !/district_code/i.test(write.error.message)) {
      return { error: write.error.message, resolved, primaries };
    }
    if (write.error && /district_code/i.test(write.error.message)) {
      const retry = await admin.from("profiles").update(basePatch).eq("id", userId);
      if (retry.error && !isMissingSchema(retry.error)) {
        return { error: retry.error.message, resolved, primaries };
      }
    }

    await admin
      .from("users")
      .update({
        home_ocd_ids: resolved.ocdIds,
        ocd_identifiers: resolved.ocdIds,
        updated_at: now,
      })
      .eq("id", userId);

    saved = true;
    revalidatePath("/ballot");
    revalidatePath("/elections");
    revalidatePath("/onboarding");
    revalidatePath("/onboarding/address");
    revalidatePath("/profile");
  }

  return { resolved, primaries, saved };
}
