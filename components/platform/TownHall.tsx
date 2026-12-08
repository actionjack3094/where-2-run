"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { InfoTooltip, TOWN_HALL_TIP } from "@/components/InfoTooltip";
import { ShareButton } from "@/components/platform/ShareButton";
import { useToast } from "@/components/ui/toast-host";
import { submitCandidateAnswer, submitConstituentQuestion } from "@/app/lib/actions/qa";
import { QUESTION_MAX, type TownHallQuestion } from "@/lib/platform/town-hall";

export function TownHall({
  debateId,
  questions,
  viewerId,
  verified,
  candidateAId,
  candidateBId,
}: {
  debateId: string;
  questions: TownHallQuestion[];
  viewerId: string | null;
  verified: boolean;
  candidateAId: string;
  candidateBId: string | null;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [draft, setDraft] = useState("");
  const seated = viewerId != null && (viewerId === candidateAId || viewerId === candidateBId);
  const alreadyAsked = viewerId != null && questions.some((question) => question.voterId === viewerId);
  const canAsk = verified && viewerId != null && !seated && !alreadyAsked;
  const canReply = seated;

  function file(task: Promise<{ error?: string }>, onDone?: () => void, success = "Saved.") {
    if (pending) return;
    setPending(true);
    setError(null);
    void task
      .then((result) => {
        setPending(false);
        if (result.error) {
          setError(result.error);
          return;
        }
        toast(success);
        onDone?.();
        router.refresh();
      })
      .catch(() => {
        setPending(false);
        setError("Could not file that. Try again.");
      });
  }

  return (
    <section className="mt-5 border-t border-amber-500/30 pt-4">
      <h3 className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-stone-600">
        Q&A
        <InfoTooltip label="Town Hall Q&A" text={TOWN_HALL_TIP} />
      </h3>
      <p className="mt-2 text-sm leading-6 text-stone-600">
        Verified voters ask one question. Only the two debate candidates can reply. There is no voter-to-voter reply
        thread.
      </p>
      {viewerId == null ? (
        <p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-50/50 px-3 py-2 text-sm leading-6 text-stone-700">
          Live Q&A is read-only while signed out.{" "}
          <Link href="/login" className="text-amber-800">
            Sign in
          </Link>{" "}
          and verify to ask one question.
        </p>
      ) : !verified && !seated ? (
        <p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-50/50 px-3 py-2 text-sm leading-6 text-stone-700">
          <Link href="/verify" className="text-amber-800">
            Verify with Stripe
          </Link>{" "}
          to ask a question. Candidate replies stay visible to everyone.
        </p>
      ) : alreadyAsked && !seated ? (
        <p className="mt-3 text-sm leading-6 text-stone-600">You already filed your one question on this debate.</p>
      ) : null}
      {questions.length === 0 ? (
        <p className="mt-3 text-sm text-stone-600">No questions yet.</p>
      ) : (
        <ul className="mt-3 grid gap-4">
          {questions.map((question) => {
            const answered = question.answers.some((answer) => answer.candidateId === viewerId);
            return (
              <li key={question.id}>
                <p className="text-sm leading-6 text-stone-600">
                  <span className="font-medium text-stone-900">{question.voterName}. </span>
                  {question.content}
                </p>
                {question.answers.length > 0 ? (
                  <ul className="mt-2 grid gap-2 border-l border-amber-500/30 pl-3">
                    {question.answers.map((answer) => (
                      <li key={answer.id} className="text-sm leading-6 text-stone-600">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <p>
                            <span className="font-medium text-amber-800">{answer.candidateName}. </span>
                            {answer.content}
                          </p>
                          <ShareButton
                            title={`${answer.candidateName} on WHERE 2 RUN`}
                            text={`${answer.candidateName} answered a voter in the Town Hall: “${answer.content.slice(0, 120)}${answer.content.length > 120 ? "…" : ""}”`}
                            className="shrink-0"
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {canReply && !answered ? (
                  <form
                    className="mt-2 grid gap-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const form = event.currentTarget;
                      const content = String(new FormData(form).get("answer") ?? "");
                      file(submitCandidateAnswer(question.id, content), () => form.reset());
                    }}
                  >
                    <label className="grid gap-2 text-sm text-stone-600">
                      Candidate reply
                      <textarea
                        name="answer"
                        required
                        rows={3}
                        className="w-full rounded-lg border border-amber-500/30 bg-white px-3 py-2 text-sm text-stone-900"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={pending}
                      className="justify-self-start rounded-md bg-gold-strong px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-stone-900 disabled:opacity-50"
                    >
                      {pending ? "Sending…" : "Send reply"}
                    </button>
                  </form>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
      {error ? <p className="mt-3 text-sm text-stone-600">{error}</p> : null}
      {canAsk ? (
        <form
          className="mt-4 grid gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            file(
              submitConstituentQuestion(debateId, draft),
              () => {
                form.reset();
                setDraft("");
              },
              "Question filed. Candidates can answer — voters don’t reply to each other.",
            );
          }}
        >
          <label className="grid gap-2 text-sm text-stone-600">
            Ask the candidates (no voter reply threads)
            <textarea
              name="question"
              required
              maxLength={QUESTION_MAX}
              rows={3}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              className="w-full rounded-lg border border-amber-500/30 bg-white px-3 py-2 text-sm text-stone-900"
            />
          </label>
          <div className="flex items-center justify-between gap-3">
            <button
              type="submit"
              disabled={pending || draft.trim().length === 0}
              className="civic-touch rounded-md border border-amber-500/40 px-3 text-[11px] uppercase tracking-widest text-stone-700 disabled:opacity-50"
            >
              {pending ? "Sending…" : "Ask a question"}
            </button>
            <span className="font-mono text-[11px] tabular-nums text-stone-600">
              {draft.length}/{QUESTION_MAX}
            </span>
          </div>
        </form>
      ) : null}
    </section>
  );
}
