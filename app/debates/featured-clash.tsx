"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { calculateArenaRatingChange } from "@/lib/arena-rank";
import { useTx10Clash, writeClashScored } from "@/lib/tx10-clash";
import { useToast } from "@/components/ui/toast-host";
import { LENA_CANDIDATE_HREF, TX10_ISSUES } from "@/lib/tx10-spine";

const OPENING =
  "Federal zoning should follow the pipes, not a national slogan. TX-10 runs from East Austin through Bastrop, Giddings, and Brenham, and those places do not share one housing map. I will support a density bonus only where a city already has transit, water, and an open classroom. I will vote against a mandate that drops apartments onto a county road served by a septic tank. Before another federally backed lane or unit is approved, publish the displacement count for the I-35 corridor and require a local-hire share on the job. Counties that fail the infrastructure test can opt out. A housing bill that ignores the emergency rooms from Bastrop to Brenham is a map exercise, so a floor for those hospitals belongs in the same vote. School-bond math stays public: payoff date, fee, and unit count, before any filing fee is treated as a campaign prop. That is the opening I will defend for the next 48 hours. I will not trade this map for a filing-fee slogan.";

const SAMPLE =
  "Caleb's county opt-out is a delay, not a housing plan. East Austin renters on the TX-10 edge cannot wait on a vote while the I-35 displacement count stays unpublished. I support a density bonus only where transit, water, and a classroom already exist, and I will vote down any mandate that plants apartments on a septic-tank county road. Before another federally backed lane or unit is approved, publish that displacement count and require a local-hire share. The same bill floors emergency rooms from Bastrop to Brenham and prints the school-bond payoff date, fee, and unit count before a filing fee becomes a slogan. Counties that fail the infrastructure test keep their veto. That is the rebuttal I am filing inside this 48-hour clock.";

const LENA_AR = 1340;
const CALEB_AR = 1410;
const LENA_DELTA = calculateArenaRatingChange(LENA_AR, CALEB_AR, 1, 1.35);

const CTA =
  "inline-flex min-h-11 items-center justify-center rounded-md bg-amber-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-40";

function ar(value: number) {
  return value.toLocaleString("en-US");
}

export function FeaturedClash() {
  const clash = useTx10Clash();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const demoClash = searchParams.get("demo") === "clash";
  const [composing, setComposing] = useState(demoClash);
  const [draft, setDraft] = useState(demoClash ? SAMPLE : "");
  const [posted, setPosted] = useState<string | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const filed = posted ?? (clash.scored ? SAMPLE : null);
  const lenaNext = LENA_AR + LENA_DELTA;

  useEffect(() => {
    if (!demoClash || clash.scored) return;
    setComposing(true);
    setDraft(SAMPLE);
  }, [demoClash, clash.scored]);

  function scoreClash(text: string) {
    if (evaluating) return;
    setEvaluating(true);
    window.setTimeout(() => {
      writeClashScored();
      setPosted(text.trim());
      setEvaluating(false);
      toast(`Clash scored · Lena Ortiz +${LENA_DELTA} AR`);
    }, 700);
  }

  return (
    <article className="civic-card mb-4 shadow-sm">
      <p className="text-sm font-semibold leading-6 text-amber-900">
        Live TX-10 Debate Clash · Federal Zoning & Housing Density
      </p>
      <p className="mt-1 text-sm leading-6 text-stone-600">
        Opening stance, one rebuttal, then a black-box civic score. You see the outcome and Arena Rank
        change — not the internal rubric.
      </p>
      <h2 className="mt-4 text-sm font-semibold text-stone-900">
        #1 Contender · Caleb Nguyen ({ar(clash.calebAr)} AR)
      </h2>
      <p className="mt-3 text-sm leading-6 text-stone-800">{OPENING}</p>
      <h3 className="mt-5 text-sm font-semibold text-stone-900">
        #2 Contender · Lena Ortiz ({ar(clash.lenaAr)} AR)
      </h3>
      {filed ? (
        <p className="civic-badge mt-2 border-emerald-500/50 bg-emerald-50 text-emerald-800">
          Rebuttal filed · clock cleared
        </p>
      ) : (
        <p className="civic-badge mt-2 bg-amber-50 text-amber-900">46h 12m left on the rebuttal clock</p>
      )}
      {filed ? (
        <p className="mt-3 text-sm leading-6 text-stone-800">{filed}</p>
      ) : (
        <div>
          {!composing ? (
            <button type="button" className={`${CTA} mt-4 w-full sm:w-auto`} onClick={() => setComposing(true)}>
              Post Rebuttal (+{LENA_DELTA} AR at stake)
            </button>
          ) : (
            <div className="mt-4 grid gap-2">
              <label className="grid gap-2 text-sm text-stone-600">
                Rebuttal
                <textarea
                  value={draft}
                  maxLength={1000}
                  rows={5}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Answer Caleb on TX-10 zoning reform."
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40"
                />
              </label>
              <span className="text-xs text-stone-500">{draft.length.toLocaleString("en-US")} / 1,000</span>
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  onClick={() => setDraft(SAMPLE)}
                  className="min-h-11 w-full rounded-md border border-amber-600 px-3 py-2 text-xs font-bold uppercase tracking-wider text-amber-800 sm:w-auto"
                >
                  Load sample rebuttal
                </button>
                <button
                  type="button"
                  className={`${CTA} w-full sm:w-auto`}
                  disabled={!draft.trim() || evaluating}
                  onClick={() => scoreClash(draft)}
                >
                  {evaluating ? "Scoring…" : "Evaluate Clash"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {filed ? (
        <section className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50 p-4">
          <h3 className="text-sm font-bold text-emerald-950">Clash result</h3>
          <ul className="mt-3 grid gap-1.5 text-sm leading-6 text-emerald-950">
            <li>Outcome: Lena Ortiz wins the exchange</li>
            <li>
              Arena Rank: Lena {ar(LENA_AR)} → {ar(lenaNext)} (+{LENA_DELTA} AR)
            </li>
            <li>Arena Rank: Caleb {ar(CALEB_AR)} → 1,380 (−30 AR)</li>
          </ul>
          <Link
            href={LENA_CANDIDATE_HREF}
            className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-md bg-emerald-700 px-4 text-center text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-800 sm:w-auto"
          >
            View contender profile
          </Link>
        </section>
      ) : null}
    </article>
  );
}

export function AgendaQueue() {
  return (
    <ul className="mb-4 grid gap-3">
      {TX10_ISSUES.map((issue) => (
        <li key={issue.id} className="civic-card shadow-sm">
          <p className="text-sm font-semibold text-stone-900">{issue.title}</p>
          <p className="mt-2 text-sm leading-6 text-stone-600">{issue.content}</p>
          <p className="civic-badge mt-3">{issue.upvotes} upvotes</p>
        </li>
      ))}
    </ul>
  );
}
