"use client";

import Link from "next/link";
import { LenaEscrowPledge } from "@/components/escrow/lena-escrow-line";
import { useTx10Clash } from "@/lib/tx10-clash";
import { getPrimaryTier } from "@/lib/arena-rank";
import { TX10_BOARD } from "@/lib/tx10-spine";

function money(value: number) {
  return value.toLocaleString("en-US");
}

export function Tx10Ladder() {
  const clash = useTx10Clash();
  return (
    <ol className="mt-4 grid gap-3">
      {TX10_BOARD.map((row) => {
        const lena = row.name === "Lena Ortiz";
        const ar = row.name === "Caleb Nguyen" ? clash.calebAr : lena ? clash.lenaAr : row.ar;
        return (
          <li key={row.name}>
            <Link href={row.href} className="block rounded-xl border border-amber-500/30 px-4 py-3 hover:border-amber-600">
              <p className="text-sm font-medium text-stone-900">
                #{row.rank} {getPrimaryTier(ar)} · {row.name} · {money(ar)} AR
              </p>
              {lena && clash.scored ? (
                <p className="mt-2 inline-flex rounded-full border border-emerald-500/50 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                  Rebuttal Scored · +40 AR
                </p>
              ) : null}
              <p className="mt-1 text-sm text-stone-600">
                {lena ? (
                  <LenaEscrowPledge match={clash.scored ? clash.lenaMatch : row.match} />
                ) : (
                  <>
                    {row.match}% Ideological Match · {row.escrow}
                  </>
                )}
              </p>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
