"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/ui/toast-host";
import { evaluateDebate } from "@/lib/actions/evaluate-debate";

export function ScoreDebateButton({ debateId }: { debateId: string }) {
  const router = useRouter();
  const { toast } = useToast();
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
            toast("Clash scored. Arena Rank updated.");
            router.refresh();
          });
        }}
        className="civic-touch inline-flex items-center justify-center rounded-md bg-gold-strong px-4 text-[11px] font-semibold uppercase tracking-widest text-stone-900 disabled:opacity-50"
      >
        {pending ? "Scoring…" : "Evaluate Clash"}
      </button>
      {error ? <p className="mt-2 text-sm text-stone-600">{error}</p> : null}
    </div>
  );
}
