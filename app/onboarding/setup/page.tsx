import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OnboardingSetupForm } from "@/app/onboarding/setup/setup-form";
import { StagingVerifyButton } from "@/components/platform/StagingVerifyButton";
import { getServerUser } from "@/lib/db/supabase-server";
import { stagingVerifyEnabled } from "@/lib/staging";
import { loadProfile, platformAdmin } from "@/lib/platform/records";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confirm your ballot · WHERE 2 RUN",
  description: "Set your display name and home district before the ideology diagnostic.",
};

export default async function OnboardingSetupPage() {
  const user = await getServerUser();
  if (!user) redirect("/login?mode=create&next=%2Fonboarding%2Fsetup");

  let displayName = "";
  let zipHint = "78701 Austin, TX";
  let verified = false;
  try {
    const profile = await loadProfile(platformAdmin(), user.id);
    displayName = profile?.display_name?.trim() || profile?.full_name?.trim() || "";
    verified = Boolean(profile?.is_verified || profile?.tier2_status === "verified");
  } catch {
    displayName = "";
  }

  return (
    <main className="flex min-h-full w-full flex-1 flex-col bg-stone-50 text-stone-900">
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 py-10 pb-16">
        <header>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-amber-700">Welcome</p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-stone-900">
            Confirm your name and district
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-stone-600">
            We save your display name and map your address to overlapping primaries before the
            ideology diagnostic.
          </p>
        </header>
        <OnboardingSetupForm initialName={displayName} initialAddress={zipHint} />
        {!verified ? (
          <div className="mt-8">
            <StagingVerifyButton enabled={stagingVerifyEnabled()} />
          </div>
        ) : (
          <p className="mt-8 text-sm text-stone-600">Your district residency is already verified.</p>
        )}
      </div>
    </main>
  );
}
