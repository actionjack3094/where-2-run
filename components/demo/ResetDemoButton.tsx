"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { resetDemoState } from "@/lib/demo-state";

export function ResetDemoButton() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [busy, setBusy] = useState(false);

  function handleReset() {
    if (busy) return;
    setBusy(true);
    resetDemoState();

    const next = pathname === "/" || pathname === "/townhall" ? pathname : "/townhall";
    const params = new URLSearchParams(searchParams.toString());
    params.delete("calibrated");
    const href = params.size > 0 && next === pathname ? `${next}?${params.toString()}` : next;

    router.replace(href);
    router.refresh();
    window.location.assign(href);
  }

  return (
    <button
      type="button"
      onClick={handleReset}
      disabled={busy}
      className="text-[11px] font-medium uppercase tracking-widest text-stone-500 transition-colors hover:text-stone-900 disabled:cursor-wait disabled:opacity-60"
    >
      {busy ? "Resetting Demo..." : "Reset Demo"}
    </button>
  );
}
