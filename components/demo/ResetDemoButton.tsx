"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/components/ui/toast-host";
import { resetDemoState } from "@/lib/demo-state";
import { cn } from "@/lib/utils";

export function ResetDemoButton({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  function handleReset() {
    if (busy) return;
    setBusy(true);
    resetDemoState();
    toast("Demo reset. Start again from Step 1.");

    const next = pathname === "/" || pathname === "/ballot" ? pathname : "/ballot?demo=1&zip=78731";
    const params = new URLSearchParams(searchParams.toString());
    params.delete("calibrated");
    const href =
      next.includes("?")
        ? next
        : params.size > 0 && next === pathname
          ? `${next}?${params.toString()}`
          : next;

    router.replace(href);
    router.refresh();
    window.setTimeout(() => {
      window.location.assign(href);
    }, 120);
  }

  return (
    <button
      type="button"
      onClick={handleReset}
      disabled={busy}
      className={cn(
        "text-[11px] font-medium uppercase tracking-widest text-stone-500 transition-colors hover:text-stone-900 disabled:cursor-wait disabled:opacity-60",
        className,
      )}
    >
      {busy ? "Resetting Demo…" : "Reset Demo"}
    </button>
  );
}
