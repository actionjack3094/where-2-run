import Link from "next/link";
import { Tx10Ladder } from "@/components/elections/tx10-ladder";
import { ARENA_TIER_LADDER, getPrimaryTier } from "@/lib/arena-rank";
import type { LeaderRow } from "@/lib/platform/types";

function money(value: number) {
  return value.toLocaleString("en-US");
}

export function PrimaryLeaderboard({
  slug,
  ranked,
  unranked,
}: {
  slug: string;
  ranked: LeaderRow[];
  unranked: LeaderRow[];
}) {
  const tx10 = slug === "tx-10-dem";
  return (
    <section className="mt-10">
      <h2 className="font-display text-xl text-stone-900">Leaderboard</h2>
      <ul className="mt-2 grid gap-1 text-sm text-stone-600">
        {ARENA_TIER_LADDER.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      {tx10 ? (
        <Tx10Ladder />
      ) : ranked.length === 0 && unranked.length === 0 ? (
        <p className="mt-4 text-sm text-stone-600">No contenders on this primary ladder yet.</p>
      ) : (
        <ol className="mt-4 grid gap-3">
          {[...ranked, ...unranked].map((row, index) => {
            const ar = row.civicStanding;
            const name = row.legalName ?? row.displayName;
            return (
              <li key={row.userId} className="rounded-xl border border-amber-500/30 px-4 py-3">
                <Link href={`/profile/${row.userId}`} className="text-sm font-medium text-stone-900 hover:text-amber-800">
                  #{index + 1} {getPrimaryTier(ar)} · {name} · {money(ar)} AR
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
