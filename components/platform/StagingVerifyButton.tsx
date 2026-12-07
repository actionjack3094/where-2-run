"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { stagingVerifyDistrictResidency } from "@/lib/actions/staging-verify";

export function StagingVerifyButton({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!enabled) return null;

  return (
    <div className="rounded-xl border border-dashed border-amber-500/50 bg-amber-50/60 px-4 py-4">
      <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-900">
        Staging Beta
      </p>
      <p className="mt-2 text-sm leading-6 text-stone-700">
        Verify My District Residency for Agenda and Q&A testing without Stripe KYC. Requires a
        TX / Austin address or ZIP on your profile.
      </p>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (pending) return;
          setPending(true);
          setError(null);
          setMessage(null);
          void stagingVerifyDistrictResidency().then((result) => {
            setPending(false);
            if (result.error) {
              setError(result.error);
              return;
            }
            setMessage(result.message ?? "Verified for staging.");
            router.refresh();
          });
        }}
        className="mt-3 inline-flex h-10 items-center justify-center rounded-md bg-stone-900 px-4 text-[11px] font-semibold uppercase tracking-widest text-stone-50 disabled:opacity-50"
      >
        {pending ? "Verifying…" : "Staging Beta: Verify My District Residency"}
      </button>
      {error ? <p className="mt-2 text-sm text-stone-600">{error}</p> : null}
      {message ? <p className="mt-2 text-sm text-stone-900">{message}</p> : null}
    </div>
  );
}
