"use client";

import { useState } from "react";
import { SCOUT_QUESTIONS, writeScoutCoordinate } from "@/lib/scout/calibration";
import { cn } from "@/lib/utils";

export function ScoutCalibration({ onComplete }: { onComplete: (point: { x: number; y: number }) => void }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<{ x?: number; y?: number }>({});

  const question = SCOUT_QUESTIONS[index];
  if (!question) return null;

  return (
    <section className="civic-card">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-800">
        Step A · Anonymous calibration
      </p>
      <h2 className="mt-2 font-display text-2xl text-stone-900">Map your ideology first</h2>
      <p className="mt-2 text-sm leading-6 text-stone-600">
        Prospective candidates calibrate before seeing WHERE they have a viable shot. No party pick —
        we plot you against both major-party primaries in each district.
      </p>

      <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-stone-200">
        <div
          className="h-full bg-gold-strong transition-all"
          style={{ width: `${((index + 1) / SCOUT_QUESTIONS.length) * 100}%` }}
        />
      </div>
      <p className="mt-3 text-[11px] uppercase tracking-widest text-stone-500">
        {question.topic} · Question {index + 1} of {SCOUT_QUESTIONS.length}
      </p>
      <h3 className="mt-2 text-lg font-semibold text-stone-900">{question.prompt}</h3>

      <ul className="mt-4 grid gap-2">
        {question.options.map((option) => (
          <li key={option.id}>
            <button
              type="button"
              className={cn(
                "civic-touch w-full rounded-xl border px-4 py-3 text-left text-sm leading-6 transition-colors",
                "border-amber-500/35 bg-white text-stone-800 hover:border-amber-600",
              )}
              onClick={() => {
                const next = { ...answers, [question.axis]: option.score };
                setAnswers(next);
                if (index < SCOUT_QUESTIONS.length - 1) {
                  setIndex((value) => value + 1);
                  return;
                }
                if (next.x == null || next.y == null) return;
                const point = writeScoutCoordinate(next.x, next.y);
                onComplete(point);
              }}
            >
              {option.label}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
