import Link from "next/link";
import { Tx10Ladder } from "@/components/elections/tx10-ladder";
import { ARENA_TIER_LADDER, getPrimaryTier } from "@/lib/arena-rank";
import { formatCents, projectPoolPayouts, type PoolSplit } from "@/lib/platform/primary-pool";
import type { LeaderRow } from "@/lib/platform/types";

function money(value: number) {
  return value.toLocaleString("en-US");
}

const PLACE_BADGE: Record<1 | 2 | 3, string> = {
  1: "#1 · 60%",
  2: "#2 · 25%",
  3: "#3 · 15%",
};

export function PrimaryLeaderboard({
  slug,
  ranked,
  unranked,
  signedIn = true,
  poolTotalCents = 0,
  poolSplit = { first: 60, second: 25, third: 15 },
}: {
  slug: string;
  ranked: LeaderRow[];
  unranked: LeaderRow[];
  signedIn?: boolean;
  poolTotalCents?: number;
  poolSplit?: PoolSplit;
}) {
  const rows = [...ranked, ...unranked];
  const showDemo = slug === "tx-10-dem" && !signedIn && rows.length === 0;
  const payouts = projectPoolPayouts(
    poolTotalCents,
    poolSplit,
    rows.slice(0, 3).map((row) => ({
      userId: row.userId,
      name: row.legalName ?? row.displayName,
      civicStanding: row.civicStanding,
    })),
  );
  const payoutByUser = new Map(
    payouts
      .filter((row) => row.contender)
      .map((row) => [row.contender!.userId, row]),
  );

  return (
    <section className="mt-10">
      <h2 className="font-display text-xl text-stone-900">Arena Leaderboard</h2>
      <p className="mt-2 text-sm leading-6 text-stone-600">
        Live exploratory candidates sorted by Arena Rank — the public score from judged debates in
        this primary. Top three seats preview the progressive pool split (60% / 25% / 15%).
      </p>
      <ul className="mt-2 grid gap-1 text-sm text-stone-600">
        {ARENA_TIER_LADDER.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>

      {showDemo ? <Tx10Ladder /> : null}

      {!showDemo && rows.length === 0 ? (
        <p className="mt-4 text-sm text-stone-600">No contenders on this primary ladder yet.</p>
      ) : null}

      {!showDemo && rows.length > 0 ? (
        <>
          <ol className="mt-4 grid gap-3">
            {rows.map((row, index) => {
              const ar = row.civicStanding;
              const name = row.legalName ?? row.displayName;
              const place = (index + 1) as 1 | 2 | 3;
              const payout = payoutByUser.get(row.userId);
              return (
                <li key={row.userId} className="rounded-xl border border-amber-500/30 px-4 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/profile/${row.userId}`}
                        className="text-sm font-medium text-stone-900 hover:text-amber-800"
                      >
                        #{index + 1} {getPrimaryTier(ar)} · {name} · {money(ar)} AR
                      </Link>
                      {index < 3 ? (
                        <p className="mt-2 inline-flex rounded-full border border-amber-500/40 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-amber-900">
                          {PLACE_BADGE[place]}
                          {payout ? ` · ${formatCents(payout.amountCents)} projected` : null}
                        </p>
                      ) : null}
                    </div>
                    {index < 3 ? (
                      <p className="text-[11px] uppercase tracking-widest text-stone-500">
                        Verified Ballot Filing Required to Unlock
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
          {poolTotalCents > 0 ? (
            <p className="mt-4 text-sm text-stone-600">
              Conditional primary pool {formatCents(poolTotalCents)}. Funds unlock only after verified
              ballot filing before the statutory deadline.
            </p>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
