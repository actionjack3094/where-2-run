"use server";

import { revalidatePath } from "next/cache";
import { requireActionUserId } from "@/lib/arena/auth";
import { isUuid } from "@/lib/arena/display";
import { isMissingSchema } from "@/lib/db/schema-errors";
import { platformAdmin } from "@/lib/platform/records";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type PrimaryPledgeResult = {
  error?: string;
  message?: string;
};

export type PrimaryPledgeDonorType = "individual" | "pac" | "civic_sponsor";

const DEMO_ONLY = "Supabase is not configured yet. Demo mode only — pledges are preview labels.";
const MAX_CENTS = 1_000_000_00;

function cleanCents(value: number) {
  if (!Number.isFinite(value) || value < 100) return null;
  const cents = Math.round(value);
  if (cents > MAX_CENTS) return null;
  return cents;
}

export async function createPrimaryPledge(input: {
  primaryId: string;
  candidateId?: string | null;
  amountCents: number;
  donorType?: PrimaryPledgeDonorType;
}): Promise<PrimaryPledgeResult> {
  if (!hasSupabaseEnv()) return { error: DEMO_ONLY };
  if (!isUuid(input.primaryId)) return { error: "That primary is not on the board." };
  if (input.candidateId && !isUuid(input.candidateId)) {
    return { error: "That candidate is not open for pledges." };
  }
  const amountCents = cleanCents(input.amountCents);
  if (amountCents == null) return { error: "Enter a pledge of at least $1." };

  const userId = await requireActionUserId();
  if (!userId) return { error: "Sign in to file a conditional pledge." };
  if (input.candidateId && input.candidateId === userId) {
    return { error: "You cannot pledge to your own campaign." };
  }

  const donorType: PrimaryPledgeDonorType =
    input.donorType === "pac" || input.donorType === "civic_sponsor" ? input.donorType : "individual";

  const supabase = await createClient();
  const { error } = await supabase.from("primary_pledges").insert({
    primary_id: input.primaryId,
    candidate_id: input.candidateId ?? null,
    donor_id: userId,
    donor_type: donorType,
    amount_cents: amountCents,
    status: "pledged",
  });
  if (error) {
    if (isMissingSchema(error)) return { error: "Apply the primary pool migration, then reload." };
    if (error.code === "42501" || /row-level security/i.test(error.message)) {
      return { error: "Could not file that pledge." };
    }
    return { error: error.message };
  }

  const admin = platformAdmin();
  const primary = await admin.from("primaries").select("slug").eq("id", input.primaryId).maybeSingle();
  const slug = (primary.data as { slug?: string } | null)?.slug;
  revalidatePath("/elections");
  revalidatePath("/ballot");
  if (slug) revalidatePath(`/elections/${slug}`);
  if (input.candidateId) revalidatePath(`/profile/${input.candidateId}`);

  return {
    message: input.candidateId
      ? "Conditional candidate pledge recorded (escrow preview)."
      : "Conditional primary-pool pledge recorded (escrow preview).",
  };
}
