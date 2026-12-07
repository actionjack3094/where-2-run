import { GENERAL_OUTLOOK_TIP, InfoTooltip } from "@/components/InfoTooltip";
import { formatOutlookBadge, type GeneralOutlookTier } from "@/lib/platform/outlook";
import { cn } from "@/lib/utils";

export function GeneralOutlookBadge({
  match,
  tier,
  winRange,
  className,
}: {
  match: number;
  tier: GeneralOutlookTier | null;
  winRange: string | null;
  className?: string;
}) {
  const outlook = formatOutlookBadge(tier, winRange);
  return (
    <p
      className={cn(
        "inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-sm font-semibold tabular-nums text-amber-900",
        className,
      )}
    >
      <span>
        {match}% Match
        {outlook ? <span className="font-medium text-amber-800"> · {outlook}</span> : null}
      </span>
      {outlook ? <InfoTooltip label="General Outlook" text={GENERAL_OUTLOOK_TIP} /> : null}
    </p>
  );
}
