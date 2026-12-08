"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import type { ArenaCard } from "@/lib/platform/types";
import { useToast } from "@/components/ui/toast-host";
import { readLocalJson, TX10_QA_KEY } from "@/lib/demo-state";
import { useTx10Clash } from "@/lib/tx10-clash";

const REPLY =
  "Publish the displacement count before another lane, keep rural emergency rooms open from Bastrop to Brenham, and print the school-bond payoff date before the next tax cycle.";

type Question = { id: string; prompt: string; stance: string; name: string; href: string | null };

export function Tx10Qa({ seats }: { seats: ArenaCard[] }) {
  const clash = useTx10Clash();
  const { toast } = useToast();
  const [extra, setExtra] = useState<Question[]>(() => readLocalJson<Question[]>(TX10_QA_KEY, []));
  const [draft, setDraft] = useState("");
  const filed: Question[] = seats.map((seat) => ({
    id: seat.id,
    prompt: seat.prompt,
    stance: seat.stanceA,
    name: seat.sideA.name,
    href: `/profile/${seat.sideA.id}`,
  }));
  const questions = [...filed, ...extra];

  useEffect(() => {
    window.localStorage.setItem(TX10_QA_KEY, JSON.stringify(extra));
  }, [extra]);

  function addQuestion(event: FormEvent) {
    event.preventDefault();
    const prompt = draft.trim();
    if (!prompt) return;
    setExtra((current) => [...current, { id: `voter-${current.length + 1}`, prompt, stance: "", name: "You", href: null }]);
    setDraft("");
    toast("Question filed. Only candidates answer — no voter reply threads.");
  }

  return (
    <section className="mt-10">
      <h2 className="font-display text-xl text-stone-900">Voter Q&A</h2>
      <p className="mt-2 text-sm leading-6 text-stone-600">
        Ask the field one question. Candidates answer underneath. There are no voter-to-voter reply
        threads, so the exchange stays on the race.
      </p>
      <div className="mt-4 grid gap-4">
        {questions.map((question) => (
          <article key={question.id} className="rounded-xl border border-amber-500/30 px-4 py-4">
            <h3 className="text-sm font-medium text-stone-900">{question.prompt}</h3>
            {question.stance ? <p className="mt-2 text-sm leading-6 text-stone-600">{question.stance}</p> : null}
            <p className="mt-2 text-[11px] uppercase tracking-widest text-stone-600">
              {question.href ? (
                <Link href={question.href} className="hover:text-amber-800">
                  {question.name}
                </Link>
              ) : (
                question.name
              )}
            </p>
            {question.name === "James Harlan" ? (
              <div className="mt-4 border-t border-amber-500/20 pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-800">
                  #2 Contender · Lena Ortiz ({clash.lenaAr.toLocaleString("en-US")} AR)
                </p>
                <p className="mt-2 text-sm leading-6 text-stone-800">{REPLY}</p>
              </div>
            ) : null}
          </article>
        ))}
      </div>
      <form onSubmit={addQuestion} className="mt-6 grid gap-3">
        <label className="grid gap-1 text-sm text-stone-600">
          Your question
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            required
            rows={3}
            placeholder="Ask the TX-10 field one question."
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40"
          />
        </label>
        <button
          type="submit"
          className="civic-touch inline-flex w-full items-center justify-center rounded-md bg-amber-600 px-4 text-xs font-semibold uppercase tracking-widest text-white hover:bg-amber-700 sm:w-fit"
        >
          File question
        </button>
      </form>
    </section>
  );
}
