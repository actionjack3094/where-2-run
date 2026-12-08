"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Route } from "lucide-react";
import { ResetDemoButton } from "@/components/demo/ResetDemoButton";
import { DEMO_TOUR_STEPS, type DemoTourStepId } from "@/lib/demo-tour";
import { cn } from "@/lib/utils";

const COLLAPSE_KEY = "where2run:demo-tour-collapsed";

function activeStep(pathname: string, search: string): DemoTourStepId | null {
  const params = new URLSearchParams(search);
  if (pathname.startsWith("/ballot") || params.get("demo") === "1") return "match";
  if (pathname.startsWith("/debates") || params.get("demo") === "clash") return "clash";
  if (pathname.includes("tx-10-dem") || params.get("demo") === "pool") return "pool";
  return null;
}

export function DemoWalkthrough({ enabled }: { enabled: boolean }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const current = activeStep(pathname, search);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(COLLAPSE_KEY);
      if (stored === "1") setOpen(false);
    } catch {
      // ignore
    }
  }, []);

  if (!enabled) return null;

  return (
    <div className="border-b border-amber-500/30 bg-amber-50/80">
      <div className="mx-auto w-full max-w-7xl px-4 py-2 sm:px-6">
        <button
          type="button"
          onClick={() => {
            setOpen((value) => {
              const next = !value;
              try {
                window.localStorage.setItem(COLLAPSE_KEY, next ? "0" : "1");
              } catch {
                // ignore
              }
              return next;
            });
          }}
          className="flex min-h-11 w-full items-center justify-between gap-3 text-left"
          aria-expanded={open}
        >
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-amber-950">
            <Route className="h-3.5 w-3.5 shrink-0" aria-hidden />
            Demo Walkthrough (3 Steps)
          </span>
          {open ? <ChevronUp className="h-4 w-4 text-amber-900" /> : <ChevronDown className="h-4 w-4 text-amber-900" />}
        </button>

        {open ? (
          <div className="pb-3 pt-1">
            <p className="text-sm leading-6 text-stone-700">
              One-tap TX-10 persona path: match your Austin ballot, score the clash, then inspect the
              progressive pool.
            </p>
            <ol className="mt-3 grid gap-2 sm:grid-cols-3">
              {DEMO_TOUR_STEPS.map((step) => {
                const active = current === step.id;
                return (
                  <li key={step.id}>
                    <Link
                      href={step.href}
                      className={cn(
                        "flex min-h-11 flex-col justify-center rounded-xl border px-3 py-2.5 transition-colors",
                        active
                          ? "border-amber-600 bg-white text-stone-900 shadow-sm"
                          : "border-amber-500/35 bg-white/70 text-stone-800 hover:border-amber-600",
                      )}
                    >
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-amber-800">
                        Step {step.step}
                      </span>
                      <span className="mt-1 text-sm font-semibold leading-5">{step.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <ResetDemoButton className="min-h-11 rounded-md border border-stone-300 bg-white px-3 text-[11px] font-semibold uppercase tracking-widest text-stone-700" />
              <p className="text-xs text-stone-600">Clears local demo scores, escrow, and calibration.</p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
