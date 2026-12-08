"use client";

import { useState } from "react";
import { banUser, dismissFlag, hideReportedPrompt } from "@/lib/actions/moderation";
import { useToast } from "@/components/ui/toast-host";
import type { PendingFlag } from "@/lib/platform/moderation";

export function ModerationQueue({
  flags,
  preview = false,
}: {
  flags: PendingFlag[];
  preview?: boolean;
}) {
  const { toast } = useToast();
  const [rows, setRows] = useState(flags);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(flag: PendingFlag, action: "dismiss" | "ban" | "hide") {
    if (pendingId) return;
    if (action === "ban" && !window.confirm(`Ban ${flag.offenderName} and pull their open seats?`)) return;
    setPendingId(flag.id);
    setError(null);
    const result =
      action === "dismiss"
        ? await dismissFlag(flag.id)
        : action === "hide"
          ? await hideReportedPrompt(flag.id)
          : await banUser(flag.id, flag.offenderId);
    setPendingId(null);
    if (result.error) {
      setError(result.error);
      return;
    }
    toast(
      action === "dismiss"
        ? "Report dismissed."
        : action === "hide"
          ? "Prompt hidden from the Agenda Queue."
          : "Account banned from the arena.",
    );
    setRows((current) =>
      current.filter((row) =>
        action === "ban" ? row.offenderId !== flag.offenderId : row.id !== flag.id,
      ),
    );
  }

  if (rows.length === 0) {
    return <p className="mt-8 text-sm text-stone-600">No pending reports.</p>;
  }

  return (
    <div className="mt-8 grid gap-4">
      {preview ? (
        <p className="rounded-xl border border-dashed border-amber-500/50 bg-amber-50/60 px-4 py-3 text-sm leading-6 text-stone-700">
          Staging preview: moderation tools are unlocked for local/preview testing.
        </p>
      ) : null}
      {error ? <p className="text-sm text-stone-600">{error}</p> : null}
      {rows.map((flag) => (
        <article key={flag.id} className="rounded-xl border border-amber-500/30 bg-white px-5 py-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-xl text-stone-900">{flag.offenderName}</h2>
            <p className="text-[11px] uppercase tracking-widest text-stone-600">
              {flag.kind === "agenda" ? "Agenda prompt" : "Debate"} ·{" "}
              {new Date(flag.createdAt).toLocaleString()}
            </p>
          </div>
          {flag.offenderEmail ? <p className="mt-1 text-sm text-stone-600">{flag.offenderEmail}</p> : null}
          <p className="mt-4 text-[11px] uppercase tracking-widest text-stone-600">Reason</p>
          <p className="mt-1 text-sm leading-6 text-stone-700">{flag.reason}</p>
          <p className="mt-4 text-[11px] uppercase tracking-widest text-stone-600">
            {flag.kind === "agenda" ? "Reported prompt" : "Reported stance"}
          </p>
          <p className="mt-1 max-h-40 overflow-hidden whitespace-pre-wrap text-sm leading-6 text-stone-600">
            {flag.stance}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={pendingId === flag.id}
              onClick={() => void run(flag, "dismiss")}
              className="civic-touch rounded-md border border-amber-500/40 px-4 text-xs uppercase tracking-widest text-stone-700 hover:border-amber-600 disabled:opacity-50"
            >
              Dismiss Report
            </button>
            {flag.kind === "agenda" ? (
              <button
                type="button"
                disabled={pendingId === flag.id}
                onClick={() => void run(flag, "hide")}
                className="civic-touch rounded-md border border-stone-400 px-4 text-xs uppercase tracking-widest text-stone-800 disabled:opacity-50"
              >
                Hide Prompt
              </button>
            ) : (
              <button
                type="button"
                disabled={pendingId === flag.id}
                onClick={() => void run(flag, "ban")}
                className="civic-touch rounded-md bg-gold-strong px-4 text-xs font-semibold uppercase tracking-widest text-stone-900 disabled:opacity-50"
              >
                Ban User
              </button>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
