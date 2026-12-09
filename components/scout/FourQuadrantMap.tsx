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
  caption,
}: {
  dots: MapDot[];
  className?: string;
  caption?: string;
}) {
  return (
    <figure className={cn("mx-auto w-full max-w-[20rem] sm:max-w-[22rem]", className)}>
      <figcaption className="px-1 text-center text-[10px] font-medium uppercase tracking-[0.12em] text-stone-600">
        Progressive (−Y)
      </figcaption>

      <div className="mt-2 grid grid-cols-[1.5rem_minmax(0,1fr)_1.5rem] items-center gap-0.5 sm:grid-cols-[1.75rem_minmax(0,1fr)_1.75rem] sm:gap-1">
        <p className="justify-self-center text-center text-[9px] font-medium uppercase leading-3 tracking-[0.1em] text-stone-500 [writing-mode:vertical-rl] rotate-180">
          Redistrib (−X)
        </p>

        <div className="relative aspect-square min-w-0 overflow-hidden rounded-xl border border-amber-500/30 bg-white">
          <span className="absolute inset-y-3 left-1/2 w-px bg-stone-300" aria-hidden />
          <span className="absolute inset-x-3 top-1/2 h-px bg-stone-300" aria-hidden />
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
                  "absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-3.5 sm:w-3.5",
                  color,
                )}
                style={{ left: `${left}%`, top: `${top}%` }}
              />
            );
          })}
        </div>

        <p className="justify-self-center text-center text-[9px] font-medium uppercase leading-3 tracking-[0.1em] text-stone-500 [writing-mode:vertical-rl]">
          Free mkt (+X)
        </p>
      </div>

      <figcaption className="mt-2 px-1 text-center text-[10px] font-medium uppercase tracking-[0.12em] text-stone-600">
        Traditional (+Y)
      </figcaption>

      <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-stone-600">
        <li className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-stone-900 ring-1 ring-amber-500" /> You
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-700" /> Dem
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-700" /> Rep
        </li>
      </ul>
      {caption ? <p className="mt-2 text-center text-xs leading-5 text-stone-500">{caption}</p> : null}
    </figure>
  );
}
