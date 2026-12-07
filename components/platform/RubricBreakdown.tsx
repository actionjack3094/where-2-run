import type { CivicRubric } from "@/lib/actions/evaluate-debate";

export function RubricBreakdown({
  name,
  rubric,
  eloDelta,
}: {
  name: string;
  rubric: CivicRubric;
  eloDelta: number | null;
}) {
  const delta =
    eloDelta == null ? null : `${eloDelta >= 0 ? "+" : ""}${eloDelta} AR`;
  return (
    <article className="rounded-xl border border-amber-500/30 bg-white px-4 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-stone-900">{name}</h3>
        <p className="text-sm font-semibold tabular-nums text-amber-900">
          {rubric.total}/100
          {delta ? <span className="ml-2 text-stone-700">{delta}</span> : null}
        </p>
      </div>
      <dl className="mt-3 grid gap-2 text-sm text-stone-700">
        <div className="flex justify-between gap-3">
          <dt>Policy Specificity</dt>
          <dd className="tabular-nums">{rubric.policySpecificity}/40</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Prompt Directness</dt>
          <dd className="tabular-nums">{rubric.promptDirectness}/35</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Evidence & Civic Tone</dt>
          <dd className="tabular-nums">{rubric.evidenceCivicTone}/25</dd>
        </div>
      </dl>
    </article>
  );
}

export function parseStoredRubric(value: unknown): CivicRubric | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const policySpecificity = Number(row.policy_specificity ?? row.policySpecificity);
  const promptDirectness = Number(row.prompt_directness ?? row.promptDirectness);
  const evidenceCivicTone = Number(row.evidence_civic_tone ?? row.evidenceCivicTone);
  const total = Number(row.total ?? policySpecificity + promptDirectness + evidenceCivicTone);
  if (![policySpecificity, promptDirectness, evidenceCivicTone, total].every(Number.isFinite)) {
    return null;
  }
  return { policySpecificity, promptDirectness, evidenceCivicTone, total };
}
