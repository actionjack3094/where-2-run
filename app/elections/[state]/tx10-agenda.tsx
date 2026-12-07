"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { readLocalJson, TX10_AGENDA_KEY } from "@/lib/demo-state";
import { TX10_ISSUES } from "@/lib/tx10-spine";

type Issue = { id: string; title: string; content: string; upvotes: number };

function byVotes(issues: Issue[]) {
  return [...issues].sort((a, b) => b.upvotes - a.upvotes);
}

export function Tx10Agenda() {
  const [issues, setIssues] = useState<Issue[]>(() =>
    byVotes(readLocalJson<Issue[]>(TX10_AGENDA_KEY, TX10_ISSUES.map((issue) => ({ ...issue })))),
  );
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");

  useEffect(() => {
    window.localStorage.setItem(TX10_AGENDA_KEY, JSON.stringify(issues));
  }, [issues]);

  function upvote(id: string) {
    setIssues((current) => byVotes(current.map((issue) => (issue.id === id ? { ...issue, upvotes: issue.upvotes + 1 } : issue))));
  }

  function addIssue(event: FormEvent) {
    event.preventDefault();
    const next = title.trim();
    if (!next) return;
    setIssues((current) =>
      byVotes([...current, { id: `voter-${current.length + 1}`, title: next, content: detail.trim() || "Filed from the TX-10 floor.", upvotes: 1 }]),
    );
    setTitle("");
    setDetail("");
  }

  return (
    <section className="mt-10">
      <h2 className="font-display text-xl text-stone-900">Agenda Queue</h2>
      <p className="mt-2 text-sm leading-6 text-stone-600">
        Verified voters file the issues. Candidates open debates from the highest voted ones.
      </p>
      <ol className="mt-4 grid gap-4">
        {issues.map((issue) => (
          <li key={issue.id} className="rounded-xl border border-amber-500/30 px-4 py-4">
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between">
              <h3 className="min-w-0 text-sm font-medium text-stone-900">{issue.title}</h3>
              <button
                type="button"
                onClick={() => upvote(issue.id)}
                aria-label={`Upvote ${issue.title}`}
                className="w-full shrink-0 rounded-full border border-amber-500/40 px-3 py-1 text-[11px] uppercase tracking-widest text-stone-700 hover:border-amber-600 hover:text-amber-800 sm:w-auto"
              >
                {issue.upvotes} upvotes
              </button>
            </div>
            <p className="mt-2 text-sm leading-6 text-stone-600">{issue.content}</p>
            <Link href="/debates" className="mt-3 inline-flex text-xs uppercase tracking-widest text-amber-800">
              Debate this issue
            </Link>
          </li>
        ))}
      </ol>
      <form onSubmit={addIssue} className="mt-6 grid gap-3 rounded-xl border border-amber-500/30 px-4 py-4">
        <h3 className="text-sm font-medium text-stone-900">File an issue</h3>
        <label className="grid gap-1 text-sm text-stone-600">
          Issue
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            placeholder="Name the trade-off"
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40"
          />
        </label>
        <label className="grid gap-1 text-sm text-stone-600">
          Detail
          <textarea
            value={detail}
            onChange={(event) => setDetail(event.target.value)}
            rows={3}
            placeholder="What should the primary answer?"
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40"
          />
        </label>
        <button
          type="submit"
          className="inline-flex w-full justify-center rounded-md bg-amber-600 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white hover:bg-amber-700 sm:w-fit"
        >
          Add to queue
        </button>
      </form>
    </section>
  );
}
