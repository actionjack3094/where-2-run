"use client";

import { Flag } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { reportCommunityPrompt } from "@/lib/actions/moderation";

export function ReportPromptButton({
  promptId,
  viewerId,
  authorId,
}: {
  promptId: string;
  viewerId: string | null;
  authorId: string;
}) {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filed, setFiled] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!viewerId || viewerId === authorId || filed) {
    if (filed) return <p className="text-[11px] uppercase tracking-widest text-stone-600">Reported</p>;
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-stone-600 hover:text-stone-900"
      >
        <Flag className="h-3.5 w-3.5" aria-hidden />
        Report
      </button>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-stone-900/40 px-4 py-8 sm:items-center"
          onClick={() => {
            if (!pending) setOpen(false);
          }}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="w-full max-w-md rounded-xl border border-amber-500/30 bg-white px-5 py-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
            onSubmit={(event) => {
              event.preventDefault();
              if (pending) return;
              setPending(true);
              setError(null);
              void reportCommunityPrompt(promptId, reason).then((result) => {
                setPending(false);
                if (result.error) {
                  setError(result.error);
                  return;
                }
                setFiled(true);
                setOpen(false);
                setReason("");
              });
            }}
          >
            <h2 id={titleId} className="font-display text-xl text-stone-900">
              Report agenda issue
            </h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              Tell a moderator why this district issue should come off the queue.
            </p>
            <label className="mt-4 grid gap-2 text-sm text-stone-600">
              Reason
              <textarea
                required
                minLength={3}
                maxLength={1000}
                rows={4}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className="rounded-lg border border-amber-500/30 bg-white px-3 py-2 text-stone-900"
              />
            </label>
            {error ? <p className="mt-3 text-sm text-stone-600">{error}</p> : null}
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                disabled={pending}
                onClick={() => setOpen(false)}
                className="text-sm text-stone-600 hover:text-stone-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={pending}
                className="rounded-md bg-gold-strong px-4 py-2 text-xs font-semibold uppercase tracking-widest text-stone-900 disabled:opacity-50"
              >
                {pending ? "Sending…" : "Submit report"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
