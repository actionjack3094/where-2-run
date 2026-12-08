import type { Metadata } from "next";
import { Suspense } from "react";
import { BallotCard } from "@/app/ballot/ballot-card";
import { FindExactBallotBar } from "@/components/ballot/FindExactBallotBar";
import { LocalBallot } from "@/components/ballot/local-ballot";
import { StagingVerifyButton } from "@/components/platform/StagingVerifyButton";
import { electionsTabs } from "@/components/elections-tabs";
import { LaneTabs } from "@/components/lane-tabs";
import { DEMO_AUSTIN_ADDRESS } from "@/lib/demo-tour";
import { stagingVerifyEnabled } from "@/lib/staging";
import { loadMyBallotFeed } from "@/lib/ballot/load-district-feed";
import { getServerUser } from "@/lib/db/supabase-server";
import { loadTownHalls } from "@/lib/platform/town-hall";
import { loadProfile, platformAdmin } from "@/lib/platform/records";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Voter Ballot · WHERE 2 RUN",
  description: "Races on your registered home district, for voting and pledging.",
};

export default async function BallotPage() {
  const user = await getServerUser();
  const feed = await loadMyBallotFeed(user?.id ?? null);
  const locked = feed.signedOut || feed.needsZip;

  const debateIds = feed.cards.filter((card) => card.kind === "debate").map((card) => card.id);
  const halls = await loadTownHalls(debateIds).catch(() => new Map());

  let verified = false;
  if (user) {
    try {
      const profile = await loadProfile(platformAdmin(), user.id);
      verified = Boolean(profile?.is_verified || profile?.tier2_status === "verified");
    } catch {
      verified = false;
    }
  }

  return (
    <main className="flex min-h-full w-full flex-1 flex-col bg-stone-50 text-stone-900">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-stone-50/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-xl items-center justify-between px-4">
          <h1
            className="text-sm font-semibold text-stone-900"
            style={{ fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif" }}
          >
            My Voter Ballot
          </h1>
          {feed.districtLabel ? (
            <p className="text-xs font-medium uppercase tracking-widest text-stone-500">{feed.districtLabel}</p>
          ) : null}
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 pt-4">
        <LaneTabs label="Elections" tabs={electionsTabs("ballot")} />
      </div>
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">
        <Suspense fallback={<p className="civic-empty">Loading ballot map…</p>}>
          <FindExactBallotBar signedIn={Boolean(user)} initialAddress={DEMO_AUSTIN_ADDRESS} />
        </Suspense>
        {user && !verified ? (
          <div className="border-b border-stone-200 px-4 py-4">
            <StagingVerifyButton enabled={stagingVerifyEnabled()} />
          </div>
        ) : null}
        {feed.notice ? (
          <p className="border-b border-stone-200 px-4 py-3 text-sm leading-6 text-stone-600">{feed.notice}</p>
        ) : null}
        {locked ? <LocalBallot /> : null}
        {!locked && feed.cards.length === 0 ? (
          <p className="civic-empty">
            No active debates or policy statements in {feed.districtLabel ?? "your district"} yet.
            Open a Primary Hub to watch the Arena ladder, or jump to Debates for the live clash.
          </p>
        ) : null}
        {feed.cards.map((card) => (
          <BallotCard
            key={`${card.kind}:${card.id}`}
            card={card}
            signedIn={Boolean(user)}
            viewerId={user?.id ?? null}
            verified={verified}
            questions={card.kind === "debate" ? halls.get(card.id) ?? [] : []}
          />
        ))}
      </div>
    </main>
  );
}
