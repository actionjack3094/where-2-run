"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { evaluateDebate } from "@/lib/actions/evaluate-debate";

export function ScoreDebateButton({ debateId }: { debateId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (pending) return;
          setPending(true);
          setError(null);
          void evaluateDebate(debateId).then((result) => {
            setPending(false);
            if (result.error) {
              setError(result.error);
              return;
            }
            router.refresh();
          });
        }}
        className="inline-flex h-10 items-center justify-center rounded-md bg-gold-strong px-4 text-[11px] font-semibold uppercase tracking-widest text-stone-900 disabled:opacity-50"
      >
        {pending ? "Scoring…" : "Run civic rubric score"}
      </button>
      {error ? <p className="mt-2 text-sm text-stone-600">{error}</p> : null}
    </div>
  );
}
