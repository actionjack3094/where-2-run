"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/toast-host";
import { cn } from "@/lib/utils";

export function ShareButton({
  title,
  text,
  url,
  className,
}: {
  title: string;
  text: string;
  url?: string;
  className?: string;
}) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  async function share() {
    const href = url ?? (typeof window !== "undefined" ? window.location.href : "");
    const payload = { title, text, url: href };
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share(payload);
        toast("Shared.");
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${text}\n${href}`.trim());
        setCopied(true);
        toast("Link copied.");
        window.setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // User cancelled share sheet — no error surface needed.
    }
  }

  return (
    <button
      type="button"
      onClick={() => void share()}
      className={cn(
        "civic-touch inline-flex items-center justify-center rounded-md border border-amber-500/40 px-3 text-[11px] font-semibold uppercase tracking-widest text-stone-700 hover:border-amber-600 hover:text-amber-900",
        className,
      )}
    >
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
