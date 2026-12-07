"use server";

import { generateObject } from "ai";
import { z } from "zod";
import { resolveTextModel } from "@/lib/ai/provider";
import { isUuid } from "@/lib/arena/display";
import { isMissingSchema } from "@/lib/db/schema-errors";
import { DEFAULT_ELO, eloDelta, nextElo, withinAdherencePoints } from "@/lib/platform/scoring";
import { loadProfile, platformAdmin, type PlatformAdmin } from "@/lib/platform/records";
import type { PublicJudgment } from "@/lib/platform/types";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export type CivicRubric = {
  policySpecificity: number;
  promptDirectness: number;
  evidenceCivicTone: number;
  total: number;
};

export type DebateEvaluationResult = {
  error?: string;
  source?: "openai" | "heuristic";
  rubricA?: CivicRubric;
  rubricB?: CivicRubric;
  winner?: "a" | "b" | "tie";
  deltaA?: number;
  deltaB?: number;
  judgmentA?: PublicJudgment;
  judgmentB?: PublicJudgment;
};

const POLICY_TERMS =
  /\b(policy|bill|budget|tax|housing|transit|school|healthcare|climate|zoning|wage|infrastructure|permit|funding|statute|ordinance|medicare|medicaid|firearm|border|energy|water|affordable|filibuster|amendment)\b/gi;
const TOXIC =
  /\b(idiot|stupid|liar|corrupt pig|shut up|moron|trash|kill|destroy you|racist pig|fascist scum)\b/i;

const rubricSchema = z.object({
  candidate_a: z.object({
    policy_specificity: z.number().min(0).max(40),
    prompt_directness: z.number().min(0).max(35),
    evidence_civic_tone: z.number().min(0).max(25),
  }),
  candidate_b: z.object({
    policy_specificity: z.number().min(0).max(40),
    prompt_directness: z.number().min(0).max(35),
    evidence_civic_tone: z.number().min(0).max(25),
  }),
});

function clampInt(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function packRubric(parts: {
  policy_specificity: number;
  prompt_directness: number;
  evidence_civic_tone: number;
}): CivicRubric {
  const policySpecificity = clampInt(parts.policy_specificity, 0, 40);
  const promptDirectness = clampInt(parts.prompt_directness, 0, 35);
  const evidenceCivicTone = clampInt(parts.evidence_civic_tone, 0, 25);
  return {
    policySpecificity,
    promptDirectness,
    evidenceCivicTone,
    total: policySpecificity + promptDirectness + evidenceCivicTone,
  };
}

function keywordOverlap(prompt: string, stance: string) {
  const words = prompt
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 3);
  if (words.length === 0) return 0;
  const hay = stance.toLowerCase();
  const hits = words.filter((word) => hay.includes(word)).length;
  return hits / words.length;
}

function heuristicRubric(prompt: string, stance: string): CivicRubric {
  const text = stance.trim();
  const words = text.split(/\s+/).filter(Boolean).length;
  const policyHits = (text.match(POLICY_TERMS) ?? []).length;
  const overlap = keywordOverlap(prompt, text);
  const toxic = TOXIC.test(text);

  const policySpecificity = clampInt(8 + policyHits * 6 + Math.min(12, words / 8), 0, 40);
  const promptDirectness = clampInt(overlap * 35 + (words >= 40 ? 6 : 0), 0, 35);
  const evidenceCivicTone = clampInt(
    (text.match(/\b(\d+%|\$[\d,]+|study|data|evidence|report|according)\b/gi) ?? []).length * 5 +
      (words >= 50 ? 8 : 4) -
      (toxic ? 20 : 0),
    0,
    25,
  );
  return packRubric({
    policy_specificity: policySpecificity,
    prompt_directness: promptDirectness,
    evidence_civic_tone: evidenceCivicTone,
  });
}

async function scoreWithModel(prompt: string, stanceA: string, stanceB: string) {
  const resolved = resolveTextModel(process.env.DEBATE_JUDGE_MODEL?.trim() || "gpt-4o");
  if (!resolved || resolved.provider !== "openai") return null;
  try {
    const { object } = await generateObject({
      model: resolved.model,
      schema: rubricSchema,
      schemaName: "CivicDebateRubric",
      schemaDescription: "Transparent 3-part civic debate rubric scores.",
      system:
        "Score two candidate debate answers on a civic rubric. Policy Specificity 0-40, Prompt Directness 0-35, Evidence & Civic Tone 0-25. Penalize ragebait and personal attacks. Return only scores.",
      prompt: [
        `Prompt: ${prompt}`,
        `Candidate A: ${stanceA}`,
        `Candidate B: ${stanceB}`,
      ].join("\n\n"),
    });
    return {
      a: packRubric(object.candidate_a),
      b: packRubric(object.candidate_b),
      source: "openai" as const,
    };
  } catch {
    return null;
  }
}

async function loadStanding(admin: PlatformAdmin, userId: string, primaryId: string) {
  const { data, error } = await admin
    .from("primary_standings")
    .select("id, civic_standing, debates_count, ties, policy_consistency")
    .eq("user_id", userId)
    .eq("primary_id", primaryId)
    .maybeSingle();
  if (error && !isMissingSchema(error)) throw new Error(error.message);
  return data as {
    id: string;
    civic_standing: number;
    debates_count: number;
    ties: number;
    policy_consistency: number | null;
  } | null;
}

async function writeStanding(
  admin: PlatformAdmin,
  userId: string,
  primaryId: string,
  next: { civicStanding: number; debates: number; ties: number },
) {
  const existing = await loadStanding(admin, userId, primaryId);
  const patch = {
    civic_standing: next.civicStanding,
    debates_count: next.debates,
    ties: next.ties,
    updated_at: new Date().toISOString(),
  };
  if (existing?.id) {
    const { error } = await admin.from("primary_standings").update(patch).eq("id", existing.id);
    if (error) throw new Error(error.message);
    return;
  }
  const { error } = await admin.from("primary_standings").insert({
    user_id: userId,
    primary_id: primaryId,
    ...patch,
    policy_consistency: 100,
  });
  if (error) throw new Error(error.message);
}

function judgment(
  outcome: "win" | "loss" | "tie",
  eloDeltaValue: number,
  coordinate: { x: number; y: number },
): PublicJudgment {
  return { outcome, eloDelta: eloDeltaValue, coordinate };
}

/**
 * Score an arena debate on the transparent civic rubric, persist breakdowns,
 * update Arena Rank (civic_standing), and invoke apply_debate_elo when a legacy
 * debates row exists for the same id.
 */
export async function evaluateDebate(debateId: string): Promise<DebateEvaluationResult> {
  if (!hasSupabaseEnv()) return { error: "Supabase is not configured." };
  if (!isUuid(debateId)) return { error: "That debate is not on the board." };

  const admin = platformAdmin();
  const debateResult = await admin
    .from("arena_debates")
    .select(
      "id, primary_id, prompt_id, candidate_a_id, candidate_b_id, stance_a, stance_b, status, winner_id, is_tie",
    )
    .eq("id", debateId)
    .maybeSingle();
  if (debateResult.error) {
    if (isMissingSchema(debateResult.error)) {
      return { error: "Apply the platform architecture migration, then score again." };
    }
    return { error: debateResult.error.message };
  }
  const debate = debateResult.data as {
    id: string;
    primary_id: string;
    prompt_id: string;
    candidate_a_id: string;
    candidate_b_id: string | null;
    stance_a: string;
    stance_b: string | null;
    status: string;
  } | null;
  if (!debate) return { error: "That debate is not on the board." };
  if (!debate.candidate_b_id) return { error: "Both contenders must be seated." };
  const stanceA = debate.stance_a?.trim() ?? "";
  const stanceB = debate.stance_b?.trim() ?? "";
  if (!stanceA || !stanceB) return { error: "Both stances must be filed before scoring." };

  const [promptRow, profileA, profileB] = await Promise.all([
    admin.from("debate_prompts").select("prompt_text, source_prompt_id").eq("id", debate.prompt_id).maybeSingle(),
    loadProfile(admin, debate.candidate_a_id),
    loadProfile(admin, debate.candidate_b_id),
  ]);
  let promptText = (promptRow.data as { prompt_text?: string } | null)?.prompt_text?.trim() ?? "";
  const sourcePromptId = (promptRow.data as { source_prompt_id?: string | null } | null)?.source_prompt_id;
  if (sourcePromptId) {
    const community = await admin
      .from("community_prompts")
      .select("title, content")
      .eq("id", sourcePromptId)
      .maybeSingle();
    const communityRow = community.data as { title?: string; content?: string } | null;
    if (communityRow) {
      promptText = [communityRow.title, communityRow.content].filter(Boolean).join("\n") || promptText;
    }
  }

  const modeled = await scoreWithModel(promptText, stanceA, stanceB);
  const rubricA = modeled?.a ?? heuristicRubric(promptText, stanceA);
  const rubricB = modeled?.b ?? heuristicRubric(promptText, stanceB);
  const source = modeled?.source ?? "heuristic";

  const winner = withinAdherencePoints(rubricA.total, rubricB.total)
    ? "tie"
    : rubricA.total > rubricB.total
      ? "a"
      : "b";

  const standingA = await loadStanding(admin, debate.candidate_a_id, debate.primary_id);
  const standingB = await loadStanding(admin, debate.candidate_b_id, debate.primary_id);
  const ratingA = standingA?.civic_standing ?? DEFAULT_ELO;
  const ratingB = standingB?.civic_standing ?? DEFAULT_ELO;
  const outcomeA = winner === "tie" ? 0.5 : winner === "a" ? 1 : 0;
  const outcomeB = 1 - outcomeA;
  const deltaA = eloDelta(ratingA, ratingB, outcomeA);
  const deltaB = eloDelta(ratingB, ratingA, outcomeB);

  await writeStanding(admin, debate.candidate_a_id, debate.primary_id, {
    civicStanding: nextElo(ratingA, deltaA),
    debates: (standingA?.debates_count ?? 0) + 1,
    ties: (standingA?.ties ?? 0) + (winner === "tie" ? 1 : 0),
  });
  await writeStanding(admin, debate.candidate_b_id, debate.primary_id, {
    civicStanding: nextElo(ratingB, deltaB),
    debates: (standingB?.debates_count ?? 0) + 1,
    ties: (standingB?.ties ?? 0) + (winner === "tie" ? 1 : 0),
  });

  const now = new Date().toISOString();
  const winnerId =
    winner === "tie" ? null : winner === "a" ? debate.candidate_a_id : debate.candidate_b_id;
  const rubricPayloadA = {
    policy_specificity: rubricA.policySpecificity,
    prompt_directness: rubricA.promptDirectness,
    evidence_civic_tone: rubricA.evidenceCivicTone,
    total: rubricA.total,
  };
  const rubricPayloadB = {
    policy_specificity: rubricB.policySpecificity,
    prompt_directness: rubricB.promptDirectness,
    evidence_civic_tone: rubricB.evidenceCivicTone,
    total: rubricB.total,
  };

  const update = await admin
    .from("arena_debates")
    .update({
      status: "concluded",
      winner_id: winnerId,
      is_tie: winner === "tie",
      candidate_a_score: rubricA.total / 100,
      candidate_b_score: rubricB.total / 100,
      rubric_a: rubricPayloadA,
      rubric_b: rubricPayloadB,
      elo_delta_a: deltaA,
      elo_delta_b: deltaB,
      clash_stage: "closed",
      updated_at: now,
    })
    .eq("id", debate.id);
  if (update.error) {
    if (isMissingSchema(update.error) || /rubric_a|elo_delta/i.test(update.error.message)) {
      const fallback = await admin
        .from("arena_debates")
        .update({
          status: "concluded",
          winner_id: winnerId,
          is_tie: winner === "tie",
          candidate_a_score: rubricA.total / 100,
          candidate_b_score: rubricB.total / 100,
          updated_at: now,
        })
        .eq("id", debate.id);
      if (fallback.error) return { error: fallback.error.message };
    } else {
      return { error: update.error.message };
    }
  }

  const evalRows = [
    {
      debate_id: debate.id,
      candidate_id: debate.candidate_a_id,
      policy_specificity: rubricA.policySpecificity,
      prompt_directness: rubricA.promptDirectness,
      evidence_civic_tone: rubricA.evidenceCivicTone,
      total_score: rubricA.total,
      source,
    },
    {
      debate_id: debate.id,
      candidate_id: debate.candidate_b_id,
      policy_specificity: rubricB.policySpecificity,
      prompt_directness: rubricB.promptDirectness,
      evidence_civic_tone: rubricB.evidenceCivicTone,
      total_score: rubricB.total,
      source,
    },
  ];
  const civicEval = await admin.from("civic_debate_evaluations").upsert(evalRows, {
    onConflict: "debate_id,candidate_id",
  });
  if (civicEval.error && !isMissingSchema(civicEval.error)) {
    console.error("civic_debate_evaluations upsert failed.", civicEval.error.message);
  }

  // Legacy debate_evaluations when a public.debates row exists for this id.
  const legacy = await admin.from("debates").select("id").eq("id", debate.id).maybeSingle();
  if (!legacy.error && legacy.data) {
    await admin
      .from("debates")
      .update({
        winner_id: winnerId,
        updated_at: now,
      } as never)
      .eq("id", debate.id);
    for (const row of [
      { candidate_id: debate.candidate_a_id, score: rubricA.total },
      { candidate_id: debate.candidate_b_id, score: rubricB.total },
    ]) {
      await admin.from("debate_evaluations").upsert(
        {
          debate_id: debate.id,
          candidate_id: row.candidate_id,
          primary_score: row.score,
          confidence_score: source === "openai" ? 0.85 : 0.55,
          rubric_flag: "civic_rubric",
          status: "locked",
        },
        { onConflict: "debate_id,candidate_id" },
      );
    }
    const elo = await admin.rpc("apply_debate_elo", { debate_uuid: debate.id });
    if (elo.error) console.error("apply_debate_elo failed.", elo.error.message);
  } else {
    // Still attempt the RPC; no-op / error is fine when the legacy row is absent.
    const elo = await admin.rpc("apply_debate_elo", { debate_uuid: debate.id });
    if (elo.error && !/not found|no rows|does not exist/i.test(elo.error.message)) {
      console.error("apply_debate_elo failed.", elo.error.message);
    }
  }

  const coordinateA = {
    x: profileA?.ideology_x ?? 0,
    y: profileA?.ideology_y ?? 0,
  };
  const coordinateB = {
    x: profileB?.ideology_x ?? 0,
    y: profileB?.ideology_y ?? 0,
  };

  return {
    source,
    rubricA,
    rubricB,
    winner,
    deltaA,
    deltaB,
    judgmentA: judgment(
      winner === "tie" ? "tie" : winner === "a" ? "win" : "loss",
      deltaA,
      coordinateA,
    ),
    judgmentB: judgment(
      winner === "tie" ? "tie" : winner === "b" ? "win" : "loss",
      deltaB,
      coordinateB,
    ),
  };
}
