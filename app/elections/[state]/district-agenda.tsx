"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { submitCommunityPrompt, togglePromptUpvote } from "@/app/lib/actions/agenda";
import { ReportPromptButton } from "@/components/platform/ReportPromptButton";
import { useToast } from "@/components/ui/toast-host";
import type { AgendaPrompt } from "@/lib/platform/agenda";
import { AGENDA_CONTENT_MAX, AGENDA_TITLE_MAX } from "@/lib/platform/agenda";

export function DistrictAgenda({
  primaryId,
  prompts,
  verified,
  signedIn,
  closed,
  viewerId,
}: {
  primaryId: string;
  prompts: AgendaPrompt[];
  verified: boolean;
  signedIn: boolean;
  closed: boolean;
  viewerId: string | null;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const canWrite = signedIn && verified && !closed;

  return (
    <div className="mt-4 grid gap-4">
      {!signedIn ? (
        <p className="rounded-xl border border-amber-500/30 bg-amber-50/60 px-4 py-3 text-sm leading-6 text-stone-700">
          Live Agenda Queue is read-only while signed out.{" "}
          <Link href="/login" className="text-amber-800">
            Sign in
          </Link>{" "}
          and verify with Stripe to upvote or file an issue.
        </p>
      ) : !verified ? (
        <p className="rounded-xl border border-amber-500/30 bg-amber-50/60 px-4 py-3 text-sm leading-6 text-stone-700">
          You can read the live queue.{" "}
          <Link href="/verify" className="text-amber-800">
            Verify with Stripe
          </Link>{" "}
          to upvote or submit a district issue.
        </p>
      ) : null}

      {prompts.length === 0 ? (
        <p className="text-sm text-stone-600">No issues filed for this primary yet.</p>
      ) : (
        prompts.map((prompt) => (
          <article key={prompt.id} className="rounded-xl border border-amber-500/30 px-4 py-4">
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between">
              <h3 className="min-w-0 text-sm font-medium text-stone-900">{prompt.title}</h3>
              <button
                type="button"
                disabled={!canWrite || pendingId === prompt.id}
                onClick={() => {
                  if (!signedIn) {
                    setError("Sign in to upvote an issue.");
                    return;
                  }
                  if (!verified) {
                    setError("Stripe verification is required to upvote an issue.");
                    return;
                  }
                  setPendingId(prompt.id);
                  setError(null);
                  void togglePromptUpvote(prompt.id).then((result) => {
                    setPendingId(null);
                    if (result.error) {
                      setError(result.error);
                      return;
                    }
                    toast(prompt.viewerUpvoted ? "Upvote removed." : "Issue upvoted.");
                    router.refresh();
                  });
                }}
                className="civic-touch w-full shrink-0 rounded-full border border-amber-500/40 px-3 text-[11px] uppercase tracking-widest text-stone-700 hover:border-gold hover:text-amber-800 disabled:opacity-50 sm:w-auto"
              >
                {prompt.viewerUpvoted ? "Upvoted" : "Upvote"} {prompt.upvoteCount}
              </button>
            </div>
            <p className="mt-2 text-sm leading-6 text-stone-600">{prompt.content}</p>
            <div className="mt-3">
              <ReportPromptButton promptId={prompt.id} viewerId={viewerId} authorId={prompt.voterId} />
            </div>
          </article>
        ))
      )}

      {error ? <p className="text-sm text-stone-600">{error}</p> : null}
      {message ? <p className="text-sm text-stone-900">{message}</p> : null}

      {closed ? (
        <p className="text-sm text-stone-600">This primary has closed. The agenda is locked.</p>
      ) : canWrite ? (
        <form
          className="grid gap-3 rounded-xl border border-amber-500/30 px-4 py-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (submitting) return;
            const form = event.currentTarget;
            const data = new FormData(form);
            setSubmitting(true);
            setError(null);
            setMessage(null);
            void submitCommunityPrompt(
              primaryId,
              String(data.get("title") ?? ""),
              String(data.get("content") ?? ""),
            ).then((result) => {
              setSubmitting(false);
              if (result.error) {
                setError(result.error);
                return;
              }
              form.reset();
              const note = result.message ?? "Issue filed on the Agenda Queue.";
              setMessage(note);
              toast(note);
              router.refresh();
            });
          }}
        >
          <p className="text-[11px] uppercase tracking-widest text-stone-600">Submit issue</p>
          <label className="grid gap-2 text-sm text-stone-600">
            Title
            <input
              name="title"
              required
              maxLength={AGENDA_TITLE_MAX}
              className="w-full rounded-lg border border-amber-500/30 bg-white px-3 py-2 text-stone-900"
            />
          </label>
          <label className="grid gap-2 text-sm text-stone-600">
            Description
            <textarea
              name="content"
              required
              maxLength={AGENDA_CONTENT_MAX}
              rows={4}
              className="w-full rounded-lg border border-amber-500/30 bg-white px-3 py-2 text-stone-900"
            />
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="justify-self-start rounded-md bg-gold-strong px-4 py-2 text-xs font-semibold uppercase tracking-widest text-stone-900 disabled:opacity-50"
          >
            {submitting ? "Filing…" : "Submit issue"}
          </button>
        </form>
      ) : null}
    </div>
  );
}
