"use server";

import { revalidatePath } from "next/cache";
import { requireActionUserId } from "@/lib/arena/auth";
import { findExactBallotByAddress } from "@/lib/actions/ballot-districts";
import { isMissingSchema } from "@/lib/db/schema-errors";
import { platformAdmin } from "@/lib/platform/records";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export type OnboardingProfileResult = {
  error?: string;
  message?: string;
  nextPath?: string;
};

export async function saveOnboardingIdentity(input: {
  displayName: string;
  addressOrZip: string;
}): Promise<OnboardingProfileResult> {
  if (!hasSupabaseEnv()) return { error: "Supabase is not configured." };
  const userId = await requireActionUserId();
  if (!userId) return { error: "Sign in to finish onboarding." };

  const name = input.displayName.trim().replace(/\s+/g, " ");
  if (name.length < 1 || name.length > 48) {
    return { error: "Display name needs 1 to 48 characters." };
  }

  const admin = platformAdmin();
  const { error } = await admin
    .from("profiles")
    .update({ display_name: name, updated_at: new Date().toISOString() })
    .eq("id", userId);
  if (error) {
    if (isMissingSchema(error)) {
      return { error: "Apply the platform architecture migration, then try again." };
    }
    return { error: error.message };
  }

  const ballot = await findExactBallotByAddress(input.addressOrZip);
  if (ballot.error) return { error: ballot.error };

  revalidatePath("/onboarding");
  revalidatePath("/ballot");
  revalidatePath(`/profile/${userId}`);

  return {
    message: "Profile saved. Continue to the ideology diagnostic.",
    nextPath: "/onboarding",
  };
}
