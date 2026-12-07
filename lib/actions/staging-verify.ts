"use server";

import { revalidatePath } from "next/cache";
import { requireActionUserId } from "@/lib/arena/auth";
import { AUSTIN_DEMO_ZIPS, austinTexasFallback } from "@/lib/civic/resolve-districts";
import { isMissingSchema } from "@/lib/db/schema-errors";
import { stagingVerifyEnabled } from "@/lib/staging";
import { platformAdmin } from "@/lib/platform/records";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export type StagingVerifyResult = {
  error?: string;
  message?: string;
  verified?: boolean;
};

function hasValidTxAustinFootprint(input: {
  ocdIds: string[] | null | undefined;
  zip: string | null | undefined;
  districtCode: string | null | undefined;
}) {
  const ocds = input.ocdIds ?? [];
  const zip = (input.zip ?? "").replace(/\D/g, "").slice(0, 5);
  if (zip && (AUSTIN_DEMO_ZIPS.has(zip) || zip.startsWith("78"))) return true;
  if (ocds.some((id) => id.includes("/state:tx"))) return true;
  if (input.districtCode && /^\d+$/.test(input.districtCode)) return true;
  return false;
}

/**
 * Staging-only helper: mark a profile verified after confirming a TX/Austin
 * address footprint so beta testers can exercise Agenda and Q&A writes.
 */
export async function stagingVerifyDistrictResidency(): Promise<StagingVerifyResult> {
  if (!stagingVerifyEnabled()) {
    return { error: "Staging verification is disabled in this environment." };
  }
  if (!hasSupabaseEnv()) return { error: "Supabase is not configured." };

  const userId = await requireActionUserId();
  if (!userId) return { error: "Sign in to verify for staging." };

  const admin = platformAdmin();
  const profile = await admin
    .from("profiles")
    .select("id, ocd_ids, voting_zip_code, district_code, is_verified")
    .eq("id", userId)
    .maybeSingle();
  if (profile.error) {
    if (isMissingSchema(profile.error)) {
      return { error: "Apply the voter address migration, then try again." };
    }
    return { error: profile.error.message };
  }
  const row = profile.data as {
    ocd_ids?: string[] | null;
    voting_zip_code?: string | null;
    district_code?: string | null;
    is_verified?: boolean | null;
  } | null;
  if (!row) return { error: "Complete onboarding so a profile row exists first." };

  let ocdIds = Array.isArray(row.ocd_ids) ? row.ocd_ids : [];
  let zip = row.voting_zip_code ?? null;
  let districtCode = row.district_code ?? null;

  if (!hasValidTxAustinFootprint({ ocdIds, zip, districtCode })) {
    const fallback = austinTexasFallback(zip || "Austin, TX 78701");
    ocdIds = fallback.ocdIds;
    zip = zip || fallback.zip;
    districtCode = districtCode || fallback.districtCode;
  }

  if (!hasValidTxAustinFootprint({ ocdIds, zip, districtCode })) {
    return {
      error: "Enter a valid Texas / Austin address or ZIP on your ballot before staging verify.",
    };
  }

  const now = new Date().toISOString();
  const { error } = await admin
    .from("profiles")
    .update({
      is_verified: true,
      tier2_status: "verified",
      ocd_ids: ocdIds,
      voting_zip_code: zip,
      district_code: districtCode,
      updated_at: now,
    })
    .eq("id", userId);
  if (error) {
    if (/district_code/i.test(error.message)) {
      const retry = await admin
        .from("profiles")
        .update({
          is_verified: true,
          tier2_status: "verified",
          ocd_ids: ocdIds,
          voting_zip_code: zip,
          updated_at: now,
        })
        .eq("id", userId);
      if (retry.error) return { error: retry.error.message };
    } else {
      return { error: error.message };
    }
  }

  await admin
    .from("users")
    .update({
      is_verified: true,
      home_ocd_ids: ocdIds,
      ocd_identifiers: ocdIds,
      updated_at: now,
    })
    .eq("id", userId);

  revalidatePath("/ballot");
  revalidatePath("/elections");
  revalidatePath("/profile");
  revalidatePath("/verify");
  revalidatePath("/onboarding");

  return {
    verified: true,
    message: "Staging beta: district residency marked verified. Agenda and Q&A writes are unlocked.",
  };
}
