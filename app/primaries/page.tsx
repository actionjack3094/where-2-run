import type { Metadata } from "next";
import Link from "next/link";
import { ScoutExperience } from "@/app/scout/scout-experience";
import { stateFromHome } from "@/lib/elections/matched";
import { getServerUser } from "@/lib/db/supabase-server";
import { isMissingSchema } from "@/lib/db/schema-errors";
import type { ScoutPrimaryInput } from "@/lib/platform/candidate-match";
import {
  loadHomeOcdIds,
  loadPrimaries,
  loadProfile,
  type PlatformAdmin,
} from "@/lib/platform/records";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Primaries · WHERE 2 RUN",
  description:
    "Prospective candidates calibrate anonymously, then see party-agnostic primary matches ranked by fit and viability.",
};

function toScoutPrimary(
  row: Awaited<ReturnType<typeof loadPrimaries>>[number],
): ScoutPrimaryInput {
  const ideologyX = Number(
    (row as { ideology_x?: number | null }).ideology_x ?? row.baseline_x ?? 0,
  );
  const ideologyY = Number(
    (row as { ideology_y?: number | null }).ideology_y ?? row.baseline_y ?? 0,
  );
  return {
    id: row.id,
    party: row.party,
    officeName: row.office_name,
    state: row.state,
    district: row.district,
    slug: row.slug,
    generalSlug: row.general_slug,
    ocdId: row.ocd_id,
    level: row.level,
    ideologyX,
    ideologyY,
    ideologySource: (row as { ideology_source?: string | null }).ideology_source ?? null,
    electoralViabilityScore:
      (row as { electoral_viability_score?: number | null }).electoral_viability_score ?? null,
    incumbentCfscore: (row as { incumbent_cfscore?: number | null }).incumbent_cfscore ?? null,
    isOpenSeat: Boolean((row as { is_open_seat?: boolean }).is_open_seat),
    uncontestedLastCycle: Boolean((row as { uncontested_last_cycle?: boolean }).uncontested_last_cycle),
    incumbentDrift: Boolean((row as { incumbent_drift?: boolean }).incumbent_drift),
    status: row.status,
  };
}

export default async function PrimariesPage() {
  const user = await getServerUser().catch(() => null);
  let primaries: ScoutPrimaryInput[] = [];
  let homeOcdIds: string[] = [];
  let homeState: string | null = null;
  let profilePoint: { x: number; y: number } | null = null;
  let notice: string | null = null;

  try {
    // Public SSR client — primaries are public-read. Avoids broken local service-role keys.
    const client = (await createClient()) as unknown as PlatformAdmin;
    const rows = await loadPrimaries(client);
    primaries = rows.map(toScoutPrimary);
    if (user) {
      const [profile, home] = await Promise.all([
        loadProfile(client, user.id),
        loadHomeOcdIds(client, user.id),
      ]);
      homeOcdIds = home;
      homeState = stateFromHome(home);
      if (profile?.ideology_x != null && profile.ideology_y != null) {
        profilePoint = { x: profile.ideology_x, y: profile.ideology_y };
      }
    }
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : "Could not load primaries.";
    notice = isMissingSchema({ message })
      ? "Apply the primary ideology benchmarks migration, then reload."
      : message;
  }

  return (
    <main className="flex min-h-full w-full flex-1 flex-col bg-stone-50 text-stone-900">
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col overflow-x-hidden px-4 py-10 pb-24 sm:px-6">
        <header>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-amber-800">
            Prospective candidate
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-stone-900">
            WHERE to run
          </h1>
          {!notice ? (
            <p className="mt-2 text-[11px] uppercase tracking-widest text-stone-500">
              Live board · {primaries.length} primaries from Supabase
            </p>
          ) : null}
          <p className="mt-2 max-w-xl text-sm leading-6 text-stone-600">
            Calibrate your 4-way ideology, then see eligible primaries ranked by fit and viability —
            never a voter guide matching you to candidates.
          </p>
          <p className="mt-3 text-[11px] uppercase tracking-widest">
            <Link href="/onboarding" className="text-amber-800 hover:text-stone-900">
              Full onboarding
            </Link>
            {" · "}
            <Link href="/townhall" className="text-amber-800 hover:text-stone-900">
              Town Hall
            </Link>
          </p>
        </header>
        {notice ? <p className="mt-8 text-sm text-stone-600">{notice}</p> : null}
        <ScoutExperience
          primaries={primaries}
          homeOcdIds={homeOcdIds}
          homeState={homeState}
          profilePoint={profilePoint}
        />
      </div>
    </main>
  );
}
