import { parseElo } from "@/lib/arena/elo";
import { isUuid } from "@/lib/arena/display";
import { createServerSupabase } from "@/lib/db/supabase-server";
import type { OgCard } from "@/lib/og/card";
import { formatCents } from "@/lib/platform/primary-pool";
import { displayName, loadProfiles, platformAdmin } from "@/lib/platform/records";

const FALLBACK_DEBATE = {
  kind: "debate" as const,
  topic: "Live floor",
  leftName: "Candidate A",
  rightName: "Candidate B",
  leftElo: 1200,
  rightElo: 1200,
};

async function namesFor(ids: string[]) {
  if (ids.length === 0) return new Map<string, { name: string; elo: number }>();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("users")
    .select("id, username, elo_rating")
    .in("id", ids);
  if (error) throw new Error(error.message);
  return new Map(
    (data ?? []).map((row) => [
      row.id,
      { name: row.username?.trim() || "Candidate", elo: parseElo(row.elo_rating) },
    ]),
  );
}

async function loadArenaDebateCard(debateId: string): Promise<OgCard | null> {
  const admin = platformAdmin();
  const debate = await admin
    .from("arena_debates")
    .select("id, primary_id, prompt_id, candidate_a_id, candidate_b_id, stance_a")
    .eq("id", debateId)
    .maybeSingle();
  if (debate.error || !debate.data) return null;
  const row = debate.data as {
    primary_id: string;
    prompt_id: string;
    candidate_a_id: string;
    candidate_b_id: string | null;
    stance_a: string | null;
  };

  const [primary, prompt, standings, profiles] = await Promise.all([
    admin
      .from("primaries")
      .select("office_name, state, district, pool_total_cents")
      .eq("id", row.primary_id)
      .maybeSingle(),
    admin.from("debate_prompts").select("prompt_text").eq("id", row.prompt_id).maybeSingle(),
    admin
      .from("primary_standings")
      .select("user_id, civic_standing")
      .eq("primary_id", row.primary_id)
      .in("user_id", [row.candidate_a_id, row.candidate_b_id].filter(Boolean) as string[]),
    loadProfiles(admin, [row.candidate_a_id, row.candidate_b_id].filter(Boolean) as string[]),
  ]);

  const primaryRow = primary.data as {
    office_name?: string;
    state?: string;
    district?: string | null;
    pool_total_cents?: number | null;
  } | null;
  const district = primaryRow
    ? primaryRow.district
      ? `${primaryRow.state}-${primaryRow.district}`
      : `${primaryRow.state ?? ""} ${primaryRow.office_name ?? ""}`.trim()
    : null;
  const elo = new Map(
    ((standings.data ?? []) as { user_id: string; civic_standing: number }[]).map((item) => [
      item.user_id,
      Number(item.civic_standing ?? 1200),
    ]),
  );
  const topic =
    (prompt.data as { prompt_text?: string } | null)?.prompt_text?.trim() ||
    row.stance_a?.trim() ||
    "Live floor";

  return {
    kind: "debate",
    topic,
    leftName: displayName(profiles.get(row.candidate_a_id) ?? null),
    rightName: row.candidate_b_id
      ? displayName(profiles.get(row.candidate_b_id) ?? null)
      : "Open seat",
    leftElo: elo.get(row.candidate_a_id) ?? 1200,
    rightElo: row.candidate_b_id ? elo.get(row.candidate_b_id) ?? 1200 : 1200,
    district,
    poolTotal: formatCents(Number(primaryRow?.pool_total_cents ?? 0)),
  };
}

export async function loadDebateCard(debateId: string): Promise<OgCard> {
  if (!isUuid(debateId)) return FALLBACK_DEBATE;
  try {
    const arena = await loadArenaDebateCard(debateId);
    if (arena) return arena;

    const supabase = await createServerSupabase();
    const { data, error } = await supabase
      .from("debates")
      .select("topic, candidate_a_id, candidate_b_id")
      .eq("id", debateId)
      .maybeSingle();
    if (error || !data) return { ...FALLBACK_DEBATE, topic: "Debate unavailable" };

    const ids = [data.candidate_a_id, data.candidate_b_id].filter(
      (id): id is string => Boolean(id),
    );
    const names = await namesFor(ids);
    const left = data.candidate_a_id ? names.get(data.candidate_a_id) : null;
    const right = data.candidate_b_id ? names.get(data.candidate_b_id) : null;

    return {
      kind: "debate",
      topic: data.topic?.trim() || "Live floor",
      leftName: left?.name ?? "Open seat",
      rightName: right?.name ?? "Open seat",
      leftElo: left?.elo ?? 1200,
      rightElo: right?.elo ?? 1200,
    };
  } catch {
    return FALLBACK_DEBATE;
  }
}

export async function loadPrimaryHubCard(slug: string): Promise<OgCard> {
  const fallback: OgCard = {
    kind: "primary",
    district: slug,
    prompt: "Primary arena",
    leftName: "Contender A",
    rightName: "Contender B",
    leftElo: 1200,
    rightElo: 1200,
    poolTotal: "$0",
  };
  if (!slug?.trim()) return fallback;
  try {
    const admin = platformAdmin();
    const primary = await admin
      .from("primaries")
      .select("id, office_name, state, district, pool_total_cents, slug")
      .eq("slug", slug)
      .maybeSingle();
    if (primary.error || !primary.data) return fallback;
    const row = primary.data as {
      id: string;
      office_name: string;
      state: string;
      district: string | null;
      pool_total_cents: number | null;
    };
    const district = row.district ? `${row.state}-${row.district}` : `${row.state} ${row.office_name}`;
    const [agenda, standings] = await Promise.all([
      admin
        .from("community_prompts")
        .select("title, content, upvote_count")
        .eq("primary_id", row.id)
        .order("upvote_count", { ascending: false })
        .limit(1)
        .maybeSingle(),
      admin
        .from("primary_standings")
        .select("user_id, civic_standing")
        .eq("primary_id", row.id)
        .order("civic_standing", { ascending: false })
        .limit(2),
    ]);
    const leaders = (standings.data ?? []) as { user_id: string; civic_standing: number }[];
    const profiles = await loadProfiles(
      admin,
      leaders.map((leader) => leader.user_id),
    );
    const promptRow = agenda.data as { title?: string; content?: string } | null;
    const prompt =
      promptRow?.title?.trim() ||
      promptRow?.content?.trim() ||
      `${row.office_name} primary`;

    return {
      kind: "primary",
      district,
      prompt,
      leftName: leaders[0] ? displayName(profiles.get(leaders[0].user_id) ?? null) : "Open seat",
      rightName: leaders[1] ? displayName(profiles.get(leaders[1].user_id) ?? null) : "Challenger seat",
      leftElo: leaders[0] ? Number(leaders[0].civic_standing ?? 1200) : 1200,
      rightElo: leaders[1] ? Number(leaders[1].civic_standing ?? 1200) : 1200,
      poolTotal: formatCents(Number(row.pool_total_cents ?? 0)),
    };
  } catch {
    return fallback;
  }
}

export async function loadCandidateCard(candidateId: string): Promise<OgCard> {
  if (!isUuid(candidateId)) {
    return { kind: "candidate", name: "Candidate", office: "Campaign", elo: 1200 };
  }
  try {
    const supabase = await createServerSupabase();
    const [{ data: user }, { data: ticket }] = await Promise.all([
      supabase.from("users").select("username, elo_rating").eq("id", candidateId).maybeSingle(),
      supabase
        .from("candidates")
        .select("display_name, office_sought")
        .eq("id", candidateId)
        .maybeSingle(),
    ]);

    return {
      kind: "candidate",
      name: ticket?.display_name?.trim() || user?.username?.trim() || "Candidate",
      office: ticket?.office_sought?.trim() || "Campaign",
      elo: parseElo(user?.elo_rating),
    };
  } catch {
    return { kind: "candidate", name: "Candidate", office: "Campaign", elo: 1200 };
  }
}

export async function loadRankingsCard(): Promise<OgCard> {
  try {
    const supabase = await createServerSupabase();
    const { data, error } = await supabase
      .from("candidate_stats")
      .select("username, elo_rating")
      .order("elo_rating", { ascending: false })
      .limit(5);
    if (error) return { kind: "rankings", rows: [] };
    return {
      kind: "rankings",
      rows: (data ?? []).map((row) => ({
        name: row.username?.trim() || "Candidate",
        elo: parseElo(row.elo_rating),
      })),
    };
  } catch {
    return { kind: "rankings", rows: [] };
  }
}
