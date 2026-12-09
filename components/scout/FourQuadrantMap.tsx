import { cn } from "@/lib/utils";

export type MapDot = {
  id: string;
  x: number;
  y: number;
  label: string;
  tone: "you" | "dem" | "rep" | "other";
};

function clamp(value: number) {
  return Math.min(1, Math.max(-1, Number.isFinite(value) ? value : 0));
}

export function FourQuadrantMap({
  dots,
  className,
}: {
  dots: MapDot[];
  className?: string;
}) {
  return (
    <figure className={cn("w-full", className)}>
      <figcaption className="text-center text-[11px] uppercase tracking-[0.16em] text-stone-600">
        Progressive / Reformist (−Y)
      </figcaption>
      <div className="relative mt-2 aspect-square rounded-xl border border-amber-500/30 bg-white">
        <span className="absolute inset-y-3 left-1/2 w-px bg-stone-300" />
        <span className="absolute inset-x-3 top-1/2 h-px bg-stone-300" />
        <span className="absolute bottom-2 left-2 max-w-[40%] text-[10px] uppercase tracking-widest text-stone-600">
          Redistribution (−X)
        </span>
        <span className="absolute bottom-2 right-2 max-w-[40%] text-right text-[10px] uppercase tracking-widest text-stone-600">
          Free-Market (+X)
        </span>
        <span className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 text-[10px] uppercase tracking-widest text-stone-500">
          Social & Governance
        </span>
        {dots.map((dot) => {
          const x = clamp(dot.x);
          const y = clamp(dot.y);
          // Core-identity Y: -1 progressive (top) → +1 traditional (bottom)
          const left = ((x + 1) / 2) * 100;
          const top = ((y + 1) / 2) * 100;
          const color =
            dot.tone === "you"
              ? "bg-stone-900 ring-2 ring-amber-500"
              : dot.tone === "dem"
                ? "bg-sky-700"
                : dot.tone === "rep"
                  ? "bg-rose-700"
                  : "bg-stone-500";
          return (
            <span
              key={dot.id}
              title={`${dot.label} (${x.toFixed(2)}, ${y.toFixed(2)})`}
              className={cn(
                "absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full",
                color,
              )}
              style={{ left: `${left}%`, top: `${top}%` }}
            />
          );
        })}
      </div>
      <figcaption className="mt-2 text-center text-[11px] uppercase tracking-[0.16em] text-stone-600">
        Traditional / Institutional (+Y)
      </figcaption>
    </figure>
  );
}
