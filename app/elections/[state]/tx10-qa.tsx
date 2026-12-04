"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import type { ArenaCard } from "@/lib/platform/types";

const REPLY =
  "Publish the displacement count before another lane, keep rural emergency rooms open from Bastrop to Brenham, and print the school-bond payoff date before the next tax cycle.";

type Question = { id: string; prompt: string; stance: string; name: string; href: string | null };

export function Tx10Qa({ seats }: { seats: ArenaCard[] }) {
  const [extra, setExtra] = useState<Question[]>([]);
  const [draft, setDraft] = useState("");
  const filed: Question[] = seats.map((seat) => ({
    id: seat.id,
    prompt: seat.prompt,
    stance: seat.stanceA,
    name: seat.sideA.name,
    href: `/profile/${seat.sideA.id}`,
  }));
  const questions = [...filed, ...extra];

  function addQuestion(event: FormEvent) {
    event.preventDefault();
    const prompt = draft.trim();
    if (!prompt) return;
    setExtra((current) => [...current, { id: `voter-${current.length + 1}`, prompt, stance: "", name: "You", href: null }]);
    setDraft("");
  }

  return (
    <section className="mt-10">
      <h2 className="font-display text-xl text-stone-900">Voter Q&A</h2>
      <p className="mt-2 text-sm leading-6 text-stone-600">
        Voters file one question. Candidates reply underneath. Voters do not reply to each other.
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
                  #2 Contender · Lena Ortiz (1,340 AR)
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
            className="rounded-lg border border-stone-300 px-3 py-2 text-stone-900 outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40"
          />
        </label>
        <button type="submit" className="inline-flex w-fit rounded-md bg-amber-600 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white hover:bg-amber-700">
          File question
        </button>
      </form>
    </section>
  );
}
