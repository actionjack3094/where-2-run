"use client";

import { useMemo, useState } from "react";
import { ARENA_RANK_INSULATED_TIP, InfoTooltip } from "@/components/InfoTooltip";
import { RequestFundingModal } from "@/components/platform/RequestFundingModal";
import { ShareButton } from "@/components/platform/ShareButton";
import { createPrimaryPledge } from "@/lib/actions/primary-pledges";
import {
  formatCents,
  fundingMixLabel,
  poolProgress,
  projectPoolPayouts,
  PRIMARY_POOL_UNLOCK_NOTE,
  type PoolContender,
  type PoolSplit,
} from "@/lib/platform/primary-pool";

const DEMO_AMOUNTS = [2500, 5000, 15000] as const;

export function PrimaryPoolModule({
  primaryId,
  slug,
  districtLabel,
  filingFeeCents,
  poolTotalCents,
  poolSplit,
  contenders,
  fundingMix,
  candidatePledges,
  signedIn,
  viewerIsCandidate,
}: {
  primaryId: string;
  slug: string;
  districtLabel: string;
  filingFeeCents: number;
  poolTotalCents: number;
  poolSplit: PoolSplit;
  contenders: PoolContender[];
  fundingMix: { grassrootsCents: number; pacCents: number };
  candidatePledges: {
    candidateId: string;
    name: string;
    amountCents: number;
    grassrootsCents: number;
    pacCents: number;
  }[];
  signedIn: boolean;
  viewerIsCandidate: boolean;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [target, setTarget] = useState<"pool" | string>("pool");
  const [amount, setAmount] = useState<number>(DEMO_AMOUNTS[1]);
  const [requestOpen, setRequestOpen] = useState(false);

  const progress = poolProgress(poolTotalCents, filingFeeCents);
  const payouts = useMemo(
    () => projectPoolPayouts(poolTotalCents, poolSplit, contenders),
    [poolTotalCents, poolSplit, contenders],
  );
  const mix = fundingMixLabel(fundingMix.grassrootsCents, fundingMix.pacCents);
  const origin = typeof window !== "undefined" ? window.location.origin : "https://where-2-run.vercel.app";
  const hubUrl = `${origin}/elections/${slug}`;
  const poolUrl = `${hubUrl}?tab=board&fund=pool`;

  return (
    <section className="mt-10 rounded-2xl border border-amber-500/30 bg-white px-5 py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-stone-900">Filing Escrow & Primary Pool</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">{PRIMARY_POOL_UNLOCK_NOTE}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ShareButton
            title={`${districtLabel} Primary Pool`}
            text={`Help fund the ${districtLabel} progressive primary pool (60/25/15).`}
            url={poolUrl}
          />
          <button
            type="button"
            onClick={() => setRequestOpen(true)}
            className="inline-flex h-9 items-center justify-center rounded-md bg-gold-strong px-3 text-[11px] font-semibold uppercase tracking-widest text-stone-900"
          >
            Request Funding
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-amber-500/40 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-amber-900">
          {mix.label}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-stone-700">
          Arena Rank insulated
          <InfoTooltip label="Arena Rank insulation" text={ARENA_RANK_INSULATED_TIP} />
        </span>
      </div>

      <div className="mt-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <p className="text-[11px] uppercase tracking-widest text-stone-600">Progressive Primary Pool · 60% / 25% / 15%</p>
          <p className="text-sm tabular-nums text-stone-900">
            {formatCents(poolTotalCents)} of {formatCents(filingFeeCents)} statutory filing benchmark
          </p>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-stone-200" role="progressbar" aria-valuenow={Math.round(progress.percent)} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-gold-strong" style={{ width: `${progress.percent}%` }} />
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {payouts.map((row) => (
            <li key={row.place} className="rounded-xl border border-amber-500/20 px-3 py-3">
              <p className="text-[11px] uppercase tracking-widest text-stone-600">{row.label}</p>
              <p className="mt-2 text-lg font-semibold tabular-nums text-stone-900">{formatCents(row.amountCents)}</p>
              <p className="mt-1 text-sm text-stone-600">
                {row.contender ? row.contender.name : "Open Arena Rank seat"}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8">
        <h3 className="text-sm font-semibold text-stone-900">Direct Candidate Pledges</h3>
        <p className="mt-1 text-sm text-stone-600">
          Conditional escrow preview — labeled demo mode until Stripe capture is wired for this lane.
        </p>
        <ul className="mt-4 grid gap-3">
          {candidatePledges.length === 0 ? (
            <li className="text-sm text-stone-600">No direct candidate pledges yet. Pool gifts still count toward filing.</li>
          ) : (
            candidatePledges.map((row) => {
              const badge = fundingMixLabel(row.grassrootsCents, row.pacCents);
              return (
                <li key={row.candidateId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-stone-900">{row.name}</p>
                    <p className="mt-1 text-[11px] uppercase tracking-widest text-amber-800">{badge.label}</p>
                  </div>
                  <p className="text-sm tabular-nums text-stone-900">{formatCents(row.amountCents)}</p>
                </li>
              );
            })
          )}
        </ul>
      </div>

      <form
        className="mt-8 grid gap-3 rounded-xl border border-amber-500/30 bg-amber-50/40 px-4 py-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (pending) return;
          setPending(true);
          setError(null);
          setMessage(null);
          void createPrimaryPledge({
            primaryId,
            candidateId: target === "pool" ? null : target,
            amountCents: amount,
            donorType: "individual",
          }).then((result) => {
            setPending(false);
            if (result.error) {
              setError(result.error);
              return;
            }
            setMessage(result.message ?? "Pledge recorded.");
          });
        }}
      >
        <p className="text-[11px] uppercase tracking-widest text-amber-900">Conditional pledge (demo escrow preview)</p>
        <label className="grid gap-2 text-sm text-stone-700">
          Destination
          <select
            value={target}
            onChange={(event) => setTarget(event.target.value)}
            className="h-10 rounded-md border border-amber-500/30 bg-white px-3 text-stone-900"
          >
            <option value="pool">Progressive Primary Pool</option>
            {contenders.map((row) => (
              <option key={row.userId} value={row.userId}>
                Direct · {row.name}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">Amount</legend>
          {DEMO_AMOUNTS.map((cents) => (
            <button
              key={cents}
              type="button"
              onClick={() => setAmount(cents)}
              className={`rounded-full border px-3 py-1.5 text-[11px] uppercase tracking-widest ${
                amount === cents
                  ? "border-amber-600 bg-amber-100 text-amber-950"
                  : "border-amber-500/40 text-stone-700"
              }`}
            >
              {formatCents(cents)}
            </button>
          ))}
        </fieldset>
        <button
          type="submit"
          disabled={pending || !signedIn || (viewerIsCandidate && target !== "pool" && target === "")}
          className="justify-self-start rounded-md bg-stone-900 px-4 py-2 text-[11px] font-semibold uppercase tracking-widest text-stone-50 disabled:opacity-50"
        >
          {pending ? "Filing…" : signedIn ? "Pledge conditionally" : "Sign in to pledge"}
        </button>
        {error ? <p className="text-sm text-stone-600">{error}</p> : null}
        {message ? <p className="text-sm text-stone-900">{message}</p> : null}
      </form>

      <RequestFundingModal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        districtLabel={districtLabel}
        campaignUrl={hubUrl}
        poolUrl={poolUrl}
      />
    </section>
  );
}
