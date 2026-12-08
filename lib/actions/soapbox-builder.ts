"use server";

import { revalidatePath } from "next/cache";
import { requireActionUserId } from "@/lib/arena/auth";
import { isUuid } from "@/lib/arena/display";
import { isMissingSchema } from "@/lib/db/schema-errors";
import { normalizeKeyPolicies, normalizeManifesto } from "@/lib/platform/campaign";
import { DEFAULT_ELO, partyFromCoordinate } from "@/lib/platform/scoring";
import {
  displayName,
  loadHomeOcdIds,
  loadPrimaries,
  loadProfile,
  ocdMatches,
  platformAdmin,
} from "@/lib/platform/records";
import { fundingMixLabel } from "@/lib/platform/primary-pool";
import { partyLabel } from "@/lib/platform/types";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import type { Primary } from "@/types/database.types";

export type SoapboxBuilderResult = {
  error?: string;
  message?: string;
};

export type MatchedPrimaryOption = {
  id: string;
  slug: string;
  label: string;
  party: string;
};

export type SoapboxBuilderState = {
  signedIn: boolean;
  verified: boolean;
  displayName: string;
  primaries: MatchedPrimaryOption[];
  selectedPrimaryId: string | null;
  manifesto: string;
  keyPolicies: string[];
  arenaRank: number;
  platformLocked: boolean;
  lockReason: string | null;
  fundingMixLabel: string;
  poolTotalCents: number;
  candidatePledgeCents: number;
  campaignUrl: string;
};

function raceLabel(primary: Primary) {
  const seat = primary.district ? `${primary.state}-${primary.district}` : primary.state;
  const party =
    primary.party === "republican"
      ? "republican"
      : primary.party === "nonpartisan"
        ? "nonpartisan"
        : "democrat";
  return `${partyLabel(party)} · ${seat} · ${primary.office_name}`;
}

async function activeDebateLock(userId: string, primaryId: string) {
  const admin = platformAdmin();
  const asA = await admin
    .from("arena_debates")
    .select("id")
    .eq("primary_id", primaryId)
    .eq("candidate_a_id", userId)
    .in("status", ["open_challenge", "active", "pending_acceptance"])
    .limit(1);
  if (!asA.error && (asA.data?.length ?? 0) > 0) return true;
  const asB = await admin
    .from("arena_debates")
    .select("id")
    .eq("primary_id", primaryId)
    .eq("candidate_b_id", userId)
    .in("status", ["open_challenge", "active", "pending_acceptance"])
    .limit(1);
  return !asB.error && (asB.data?.length ?? 0) > 0;
}

export async function loadSoapboxBuilderState(
  preferredPrimaryId?: string | null,
): Promise<SoapboxBuilderState> {
  const empty: SoapboxBuilderState = {
    signedIn: false,
    verified: false,
    displayName: "Contender",
    primaries: [],
    selectedPrimaryId: null,
    manifesto: "",
    keyPolicies: [],
    arenaRank: DEFAULT_ELO,
    platformLocked: false,
    lockReason: null,
    fundingMixLabel: "100% Grassroots · 0% PAC",
    poolTotalCents: 0,
    candidatePledgeCents: 0,
    campaignUrl: "/candidate/soapbox",
  };
  if (!hasSupabaseEnv()) return empty;

  const userId = await requireActionUserId();
  if (!userId) return empty;

  const admin = platformAdmin();
  const profile = await loadProfile(admin, userId);
  const verified = Boolean(profile?.is_verified || profile?.tier2_status === "verified");
  const home = await loadHomeOcdIds(admin, userId).catch(() => [] as string[]);
  const all = await loadPrimaries(admin);
  const party =
    profile?.ideology_x != null && profile.ideology_y != null
      ? partyFromCoordinate({ x: profile.ideology_x, y: profile.ideology_y })
      : null;

  const matched = all
    .filter((primary) => {
      if (primary.status === "frozen") return false;
      if (party && primary.party !== party && primary.party !== "nonpartisan") return false;
      if (home.length === 0) return true;
      return ocdMatches(home, primary.ocd_id);
    })
    .map((primary) => ({
      id: primary.id,
      slug: primary.slug,
      label: raceLabel(primary),
      party: primary.party,
    }));

  const selectedPrimaryId =
    (preferredPrimaryId && matched.some((row) => row.id === preferredPrimaryId)
      ? preferredPrimaryId
      : matched[0]?.id) ?? null;

  let manifesto = "";
  let keyPolicies: string[] = [];
  let arenaRank = DEFAULT_ELO;
  let platformLocked = false;
  let poolTotalCents = 0;
  let candidatePledgeCents = 0;
  let grassroots = 0;
  let pac = 0;

  if (selectedPrimaryId) {
    const [platform, standing, primaryRow, pledges] = await Promise.all([
      admin
        .from("candidate_platforms")
        .select("manifesto, key_policies")
        .eq("user_id", userId)
        .eq("primary_id", selectedPrimaryId)
        .maybeSingle(),
      admin
        .from("primary_standings")
        .select("civic_standing, arena_rank")
        .eq("user_id", userId)
        .eq("primary_id", selectedPrimaryId)
        .maybeSingle(),
      admin
        .from("primaries")
        .select("pool_total_cents, slug")
        .eq("id", selectedPrimaryId)
        .maybeSingle(),
      admin
        .from("primary_pledges")
        .select("candidate_id, donor_type, amount_cents, status")
        .eq("primary_id", selectedPrimaryId)
        .eq("status", "pledged"),
    ]);

    const platformRow = platform.data as {
      manifesto?: string;
      key_policies?: unknown;
    } | null;
    manifesto = platformRow?.manifesto ?? "";
    keyPolicies = Array.isArray(platformRow?.key_policies)
      ? (platformRow?.key_policies as string[])
      : [];

    const standingRow = standing.data as {
      civic_standing?: number;
      arena_rank?: number;
    } | null;
    arenaRank = Number(standingRow?.civic_standing ?? standingRow?.arena_rank ?? DEFAULT_ELO);

    const primary = primaryRow.data as { pool_total_cents?: number; slug?: string } | null;
    poolTotalCents = Number(primary?.pool_total_cents ?? 0);

    for (const row of (pledges.data ?? []) as {
      candidate_id: string | null;
      donor_type: string;
      amount_cents: number;
    }[]) {
      const amount = Number(row.amount_cents ?? 0);
      const isPac = row.donor_type === "pac" || row.donor_type === "civic_sponsor";
      if (isPac) pac += amount;
      else grassroots += amount;
      if (row.candidate_id === userId) candidatePledgeCents += amount;
    }

    platformLocked = await activeDebateLock(userId, selectedPrimaryId);
  }

  const selected = matched.find((row) => row.id === selectedPrimaryId);
  return {
    signedIn: true,
    verified,
    displayName: displayName(profile),
    primaries: matched,
    selectedPrimaryId,
    manifesto,
    keyPolicies,
    arenaRank,
    platformLocked,
    lockReason: platformLocked
      ? "Platform Locked for Active Debate — core planks cannot be edited while you hold an open or active seat."
      : null,
    fundingMixLabel: fundingMixLabel(grassroots, pac).label,
    poolTotalCents,
    candidatePledgeCents,
    campaignUrl: selected ? `/elections/${selected.slug}` : "/candidate/soapbox",
  };
}

export async function declareExploratoryCandidacy(primaryId: string): Promise<SoapboxBuilderResult> {
  if (!hasSupabaseEnv()) return { error: "Supabase is not configured." };
  if (!isUuid(primaryId)) return { error: "That primary is not on the board." };
  const userId = await requireActionUserId();
  if (!userId) return { error: "Sign in to declare an exploratory candidacy." };

  const admin = platformAdmin();
  const profile = await loadProfile(admin, userId);
  if (!profile?.is_verified && profile?.tier2_status !== "verified") {
    return { error: "Verify your identity before declaring an exploratory candidacy." };
  }

  const primary = await admin.from("primaries").select("id, slug, office_name").eq("id", primaryId).maybeSingle();
  if (primary.error || !primary.data) return { error: "That primary is not on the board." };
  const row = primary.data as { id: string; slug: string; office_name: string };

  const now = new Date().toISOString();
  const candidate = await admin.from("candidates").upsert(
    {
      id: userId,
      display_name: displayName(profile),
      office_sought: row.office_name,
      bio: "",
      primary_id: primaryId,
      updated_at: now,
    } as never,
    { onConflict: "id" },
  );
  if (candidate.error && !isMissingSchema(candidate.error)) {
    // candidates table may require ideology_vector — soft-fail and still open standings.
    console.error("candidates upsert failed.", candidate.error.message);
  }

  const standing = await admin.from("primary_standings").upsert(
    {
      user_id: userId,
      primary_id: primaryId,
      civic_standing: DEFAULT_ELO,
      arena_rank: DEFAULT_ELO,
      debates_count: 0,
      debates_logged: 0,
      ties: 0,
      policy_consistency: 100,
      updated_at: now,
    } as never,
    { onConflict: "user_id,primary_id" },
  );
  if (standing.error) {
    if (isMissingSchema(standing.error)) {
      return { error: "Apply the platform architecture migration, then try again." };
    }
    // Alternate PK shape (primary_id, candidate_id)
    const alt = await admin.from("primary_standings").upsert(
      {
        candidate_id: userId,
        primary_id: primaryId,
        arena_rank: DEFAULT_ELO,
        civic_standing: DEFAULT_ELO,
      } as never,
      { onConflict: "primary_id,candidate_id" },
    );
    if (alt.error && !isMissingSchema(alt.error)) return { error: alt.error.message };
  }

  await admin
    .from("profiles")
    .update({ candidate_stage: "PROSPECTIVE", updated_at: now } as never)
    .eq("id", userId);

  revalidatePath("/candidate/soapbox");
  revalidatePath("/dashboard");
  revalidatePath(`/elections/${row.slug}`);
  revalidatePath(`/profile/${userId}`);
  return { message: "Exploratory candidacy filed. Arena Rank starts at 1,200." };
}

export async function saveSoapboxPlatform(
  primaryId: string,
  manifesto: string,
  keyPolicies: string[],
): Promise<SoapboxBuilderResult> {
  if (!hasSupabaseEnv()) return { error: "Supabase is not configured." };
  if (!isUuid(primaryId)) return { error: "That primary is not on the board." };
  const userId = await requireActionUserId();
  if (!userId) return { error: "Sign in to edit your soapbox." };

  const admin = platformAdmin();
  const profile = await loadProfile(admin, userId);
  if (!profile?.is_verified && profile?.tier2_status !== "verified") {
    return { error: "Verify your identity before publishing a soapbox." };
  }
  if (await activeDebateLock(userId, primaryId)) {
    return {
      error:
        "Platform Locked for Active Debate. Core planks cannot be edited until your open seat closes.",
    };
  }

  let text: string;
  let policies: string[];
  try {
    text = normalizeManifesto(manifesto);
    policies = normalizeKeyPolicies(keyPolicies);
  } catch (caught) {
    return { error: caught instanceof Error ? caught.message : "Check the bio and three planks." };
  }

  const now = new Date().toISOString();
  const { error } = await admin.from("candidate_platforms").upsert(
    {
      user_id: userId,
      primary_id: primaryId,
      manifesto: text,
      key_policies: policies,
      updated_at: now,
    },
    { onConflict: "user_id,primary_id" },
  );
  if (error) {
    if (isMissingSchema(error)) {
      return { error: "Apply the campaign platform migration, then publish again." };
    }
    return { error: error.message };
  }

  await admin
    .from("candidates")
    .update({ bio: text.slice(0, 500), updated_at: now } as never)
    .eq("id", userId);

  revalidatePath("/candidate/soapbox");
  revalidatePath(`/profile/${userId}`);
  revalidatePath("/dashboard");
  return { message: "Your 3-plank soapbox is live." };
}
