"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  declareExploratoryCandidacy,
  saveSoapboxPlatform,
  type SoapboxBuilderState,
} from "@/lib/actions/soapbox-builder";
import { useToast } from "@/components/ui/toast-host";
import { formatCents } from "@/lib/platform/primary-pool";

export function SoapboxBuilder({ initial }: { initial: SoapboxBuilderState }) {
  const router = useRouter();
  const { toast } = useToast();
  const [primaryId, setPrimaryId] = useState(initial.selectedPrimaryId ?? "");
  const [manifesto, setManifesto] = useState(initial.manifesto);
  const [policies, setPolicies] = useState<[string, string, string]>([
    initial.keyPolicies[0] ?? "",
    initial.keyPolicies[1] ?? "",
    initial.keyPolicies[2] ?? "",
  ]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const selected = initial.primaries.find((row) => row.id === primaryId) ?? initial.primaries[0];
  const locked = initial.platformLocked && primaryId === initial.selectedPrimaryId;
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const donateUrl = `${origin}${selected ? `/elections/${selected.slug}` : initial.campaignUrl}?fund=campaign`;

  if (!initial.signedIn) {
    return (
      <p className="mt-8 text-sm leading-6 text-stone-600">
        <Link href="/login?next=/candidate/soapbox" className="text-amber-800">
          Sign in
        </Link>{" "}
        and verify to open the Soapbox Builder.
      </p>
    );
  }

  if (!initial.verified) {
    return (
      <p className="mt-8 text-sm leading-6 text-stone-600">
        Verify your district residency before declaring an exploratory candidacy.{" "}
        <Link href="/verify" className="text-amber-800">
          Verify
        </Link>{" "}
        or use staging verify on My Ballot.
      </p>
    );
  }

  if (initial.primaries.length === 0) {
    return (
      <p className="mt-8 text-sm leading-6 text-stone-600">
        No matched primaries yet.{" "}
        <Link href="/ballot" className="text-amber-800">
          Find your exact ballot by address
        </Link>{" "}
        first.
      </p>
    );
  }

  return (
    <div className="mt-8 grid gap-8">
      <section className="rounded-2xl border border-amber-500/30 bg-white px-5 py-5">
        <h2 className="font-display text-xl text-stone-900">Exploratory candidacy</h2>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          Join a matched primary ladder at Arena Rank 1,200. You can debate as a Pundit while you build
          standing.
        </p>
        <label className="mt-4 grid gap-2 text-sm text-stone-600">
          Primary
          <select
            value={primaryId}
            onChange={(event) => {
              setPrimaryId(event.target.value);
              router.push(`/candidate/soapbox?primary=${encodeURIComponent(event.target.value)}`);
            }}
            className="h-11 rounded-lg border border-amber-500/30 bg-white px-3 text-stone-900"
          >
            {initial.primaries.map((race) => (
              <option key={race.id} value={race.id}>
                {race.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          disabled={pending || !primaryId}
          onClick={() => {
            if (pending || !primaryId) return;
            setPending(true);
            setError(null);
            setMessage(null);
            void declareExploratoryCandidacy(primaryId).then((result) => {
              setPending(false);
              if (result.error) {
                setError(result.error);
                return;
              }
              const note = result.message ?? "Exploratory candidacy filed.";
              setMessage(note);
              toast(note);
              router.refresh();
            });
          }}
          className="civic-touch mt-4 inline-flex items-center justify-center rounded-md bg-stone-900 px-4 text-[11px] font-semibold uppercase tracking-widest text-stone-50 disabled:opacity-50"
        >
          {pending ? "Filing…" : "Declare exploratory candidacy"}
        </button>
      </section>

      <section className="rounded-2xl border border-amber-500/30 bg-white px-5 py-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl text-stone-900">3-Plank Soapbox</h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              Headline bio plus your top three policy positions for {selected?.label ?? "this primary"}.
            </p>
          </div>
          {locked ? (
            <span className="rounded-full border border-amber-600 bg-amber-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-amber-950">
              Platform Locked for Active Debate
            </span>
          ) : null}
        </div>
        {locked && initial.lockReason ? (
          <p className="mt-3 text-sm leading-6 text-stone-700">{initial.lockReason}</p>
        ) : null}
        <form
          className="mt-5 grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (pending || !primaryId || locked) return;
            setPending(true);
            setError(null);
            setMessage(null);
            void saveSoapboxPlatform(primaryId, manifesto, policies).then((result) => {
              setPending(false);
              if (result.error) {
                setError(result.error);
                return;
              }
              const note = result.message ?? "Soapbox planks published.";
              setMessage(note);
              toast(note);
              router.refresh();
            });
          }}
        >
          <label className="grid gap-2 text-sm text-stone-600">
            Headline bio
            <textarea
              required
              minLength={20}
              maxLength={4000}
              rows={5}
              disabled={locked}
              value={manifesto}
              onChange={(event) => setManifesto(event.target.value)}
              className="rounded-lg border border-amber-500/30 bg-white px-3 py-2 text-stone-900 disabled:opacity-60"
            />
          </label>
          {policies.map((policy, index) => (
            <label key={index} className="grid gap-2 text-sm text-stone-600">
              Policy plank {index + 1}
              <input
                required
                maxLength={180}
                disabled={locked}
                value={policy}
                onChange={(event) => {
                  const next = [...policies] as [string, string, string];
                  next[index] = event.target.value;
                  setPolicies(next);
                }}
                className="h-11 rounded-lg border border-amber-500/30 bg-white px-3 text-stone-900 disabled:opacity-60"
              />
            </label>
          ))}
          <button
            type="submit"
            disabled={pending || locked}
            className="civic-touch inline-flex w-full items-center justify-center rounded-md bg-gold-strong px-4 text-[11px] font-semibold uppercase tracking-widest text-stone-900 disabled:opacity-50 sm:w-fit"
          >
            {pending ? "Saving…" : "Publish soapbox"}
          </button>
        </form>
      </section>

      <section className="civic-card">
        <h2 className="font-display text-xl text-stone-900">Share My Campaign Pledge Link</h2>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          One-click copy for donors. Arena Rank only moves from debated outcomes — never from dollars.
        </p>
        <dl className="mt-4 grid grid-cols-1 gap-3 text-sm text-stone-800 sm:grid-cols-3">
          <div>
            <dt className="text-[11px] uppercase tracking-widest text-stone-500">Arena Rank</dt>
            <dd className="mt-1 font-semibold tabular-nums">{initial.arenaRank.toLocaleString("en-US")} AR</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-widest text-stone-500">Funding mix</dt>
            <dd className="mt-1 font-semibold">{initial.fundingMixLabel}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-widest text-stone-500">Direct pledges</dt>
            <dd className="mt-1 font-semibold tabular-nums">{formatCents(initial.candidatePledgeCents)}</dd>
          </div>
        </dl>
        <p className="mt-4 break-all text-sm text-stone-700">{donateUrl}</p>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard.writeText(`Donate to my campaign: ${donateUrl}`).then(() => {
              setCopied(true);
              toast("Campaign pledge link copied.");
              window.setTimeout(() => setCopied(false), 1600);
            });
          }}
          className="civic-touch mt-3 inline-flex w-full items-center justify-center rounded-md border border-amber-500/40 px-4 text-[11px] font-semibold uppercase tracking-widest text-stone-700 sm:w-fit"
        >
          {copied ? "Copied" : "Copy “Donate to my campaign”"}
        </button>
      </section>

      {error ? <p className="text-sm text-stone-600">{error}</p> : null}
      {message ? <p className="text-sm text-stone-900">{message}</p> : null}
    </div>
  );
}
