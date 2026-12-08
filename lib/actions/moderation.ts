"use server";

import { revalidatePath } from "next/cache";
import { requireActionUserId } from "@/lib/arena/auth";
import { isUuid } from "@/lib/arena/display";
import { isMissingSchema } from "@/lib/db/schema-errors";
import { createServerSupabase, getServerUser } from "@/lib/db/supabase-server";
import {
  cleanReportReason,
  isPlatformAdmin,
  moderationPreviewEnabled,
  reportedStance,
  type PendingFlag,
} from "@/lib/platform/moderation";
import { displayName, loadArenaById, loadProfile, platformAdmin } from "@/lib/platform/records";

export type ModerationResult = {
  error?: string;
  message?: string;
};

function refreshArena() {
  revalidatePath("/admin/moderation");
  revalidatePath("/debates");
  revalidatePath("/ballot");
  revalidatePath("/elections");
  revalidatePath("/primaries");
}

async function requireModerator() {
  const user = await getServerUser();
  if (!user?.id) return { error: "Sign in to continue.", admin: null as ReturnType<typeof platformAdmin> | null, preview: false };
  const admin = platformAdmin();
  const profile = await loadProfile(admin, user.id);
  const role = (profile as { role?: string | null } | null)?.role ?? null;
  const allowed =
    isPlatformAdmin(user.email, profile?.is_admin === true, undefined, role) ||
    moderationPreviewEnabled();
  if (!allowed) {
    return {
      error: "This page is limited to moderators and admins.",
      admin: null as ReturnType<typeof platformAdmin> | null,
      preview: false,
    };
  }
  return {
    error: null,
    admin,
    preview: moderationPreviewEnabled() && !(profile?.is_admin === true || role === "admin" || role === "moderator"),
  };
}

export async function loadModerationQueue(): Promise<
  | { allowed: false; signedOut: boolean; message: string; preview: boolean }
  | { allowed: true; flags: PendingFlag[]; preview: boolean }
> {
  const gate = await requireModerator();
  if (!gate.admin) {
    const user = await getServerUser();
    return {
      allowed: false,
      signedOut: !user?.id,
      message: gate.error ?? "This page is limited to moderators and admins.",
      preview: false,
    };
  }

  const { data, error } = await gate.admin
    .from("flagged_content")
    .select("id, debate_id, prompt_id, offender_id, reason, status, created_at")
    .eq("status", "pending")
    .order("created_at", { ascending: true });
  if (error) {
    if (/prompt_id/i.test(error.message)) {
      const legacy = await gate.admin
        .from("flagged_content")
        .select("id, debate_id, offender_id, reason, status, created_at")
        .eq("status", "pending")
        .order("created_at", { ascending: true });
      if (legacy.error) throw new Error(legacy.error.message);
      return {
        allowed: true,
        preview: gate.preview,
        flags: await hydrateFlags(gate.admin, (legacy.data ?? []) as Array<{
          id: string;
          debate_id: string | null;
          offender_id: string;
          reason: string;
          created_at: string;
        }>),
      };
    }
    throw new Error(error.message);
  }

  return {
    allowed: true,
    preview: gate.preview,
    flags: await hydrateFlags(
      gate.admin,
      (data ?? []) as unknown as Array<{
        id: string;
        debate_id: string | null;
        prompt_id?: string | null;
        offender_id: string;
        reason: string;
        created_at: string;
      }>,
    ),
  };
}

async function hydrateFlags(
  admin: ReturnType<typeof platformAdmin>,
  rows: Array<{
    id: string;
    debate_id: string | null;
    prompt_id?: string | null;
    offender_id: string;
    reason: string;
    created_at: string;
  }>,
): Promise<PendingFlag[]> {
  const debateIds = [...new Set(rows.map((row) => row.debate_id).filter(Boolean))] as string[];
  const promptIds = [...new Set(rows.map((row) => row.prompt_id).filter(Boolean))] as string[];
  const offenderIds = [...new Set(rows.map((row) => row.offender_id))];

  const debates = new Map<
    string,
    {
      candidate_a_id: string;
      candidate_b_id: string | null;
      stance_a: string;
      stance_b: string | null;
    }
  >();
  if (debateIds.length > 0) {
    const debateResult = await admin
      .from("arena_debates")
      .select("id, candidate_a_id, candidate_b_id, stance_a, stance_b")
      .in("id", debateIds);
    if (!debateResult.error) {
      for (const debate of (debateResult.data ?? []) as {
        id: string;
        candidate_a_id: string;
        candidate_b_id: string | null;
        stance_a: string;
        stance_b: string | null;
      }[]) {
        debates.set(debate.id, debate);
      }
    }
  }

  const prompts = new Map<string, { title: string; content: string }>();
  if (promptIds.length > 0) {
    const promptResult = await admin
      .from("community_prompts")
      .select("id, title, content")
      .in("id", promptIds);
    if (!promptResult.error) {
      for (const prompt of (promptResult.data ?? []) as {
        id: string;
        title: string;
        content: string;
      }[]) {
        prompts.set(prompt.id, { title: prompt.title, content: prompt.content });
      }
    }
  }

  const offenders = new Map<string, { name: string; email: string | null }>();
  if (offenderIds.length > 0) {
    const profileResult = await admin
      .from("profiles")
      .select("id, email, display_name, full_name, legal_name")
      .in("id", offenderIds);
    if (!profileResult.error) {
      for (const row of (profileResult.data ?? []) as {
        id: string;
        email: string | null;
        display_name: string | null;
        full_name: string | null;
        legal_name: string | null;
      }[]) {
        offenders.set(row.id, {
          name: row.legal_name?.trim() || displayName(row),
          email: row.email,
        });
      }
    }
  }

  return rows.map((row) => {
    const debate = row.debate_id ? debates.get(row.debate_id) : null;
    const prompt = row.prompt_id ? prompts.get(row.prompt_id) : null;
    const offender = offenders.get(row.offender_id);
    const kind: PendingFlag["kind"] = row.prompt_id ? "agenda" : "debate";
    return {
      id: row.id,
      reason: row.reason,
      createdAt: row.created_at,
      debateId: row.debate_id,
      promptId: row.prompt_id ?? null,
      kind,
      stance: prompt
        ? `${prompt.title}\n${prompt.content}`
        : debate
          ? (reportedStance(debate, row.offender_id) ?? "Stance unavailable.")
          : "Content no longer on the board.",
      offenderId: row.offender_id,
      offenderName: offender?.name ?? "Contender",
      offenderEmail: offender?.email ?? null,
    } satisfies PendingFlag;
  });
}

export async function reportDebate(
  debateId: string,
  offenderId: string,
  reasonText: string,
): Promise<ModerationResult> {
  const reporterId = await requireActionUserId();
  if (!reporterId) return { error: "Sign in to report a debate." };
  if (!isUuid(debateId) || !isUuid(offenderId)) return { error: "That debate is not on the board." };
  if (reporterId === offenderId) return { error: "You cannot report your own stance." };

  const reason = cleanReportReason(reasonText);
  if (!reason) return { error: "Add a short reason for the report." };

  const admin = platformAdmin();
  const debate = await loadArenaById(admin, debateId);
  if (!debate) return { error: "That debate is not on the board." };
  if (reportedStance(debate, offenderId) == null) {
    return { error: "That account is not part of this debate." };
  }

  const supabase = await createServerSupabase();
  const { error } = await supabase.from("flagged_content").insert({
    reporter_id: reporterId,
    debate_id: debateId,
    offender_id: offenderId,
    reason,
    status: "pending",
  });
  if (error) {
    if (isMissingSchema(error)) return { error: "Apply the civic moderation migration, then reload." };
    return { error: error.message };
  }

  revalidatePath("/admin/moderation");
  return { message: "Report filed." };
}

export async function reportCommunityPrompt(
  promptId: string,
  reasonText: string,
): Promise<ModerationResult> {
  const reporterId = await requireActionUserId();
  if (!reporterId) return { error: "Sign in to report an issue." };
  if (!isUuid(promptId)) return { error: "That issue is not on the agenda." };

  const reason = cleanReportReason(reasonText);
  if (!reason) return { error: "Add a short reason for the report." };

  const admin = platformAdmin();
  const prompt = await admin
    .from("community_prompts")
    .select("id, voter_id, primary_id")
    .eq("id", promptId)
    .maybeSingle();
  if (prompt.error) {
    if (isMissingSchema(prompt.error)) return { error: "Apply the constituent agenda migration, then reload." };
    return { error: prompt.error.message };
  }
  const row = prompt.data as { id: string; voter_id: string; primary_id: string } | null;
  if (!row) return { error: "That issue is not on the agenda." };
  if (row.voter_id === reporterId) return { error: "You cannot report your own issue." };

  const supabase = await createServerSupabase();
  const { error } = await supabase.from("flagged_content").insert({
    reporter_id: reporterId,
    debate_id: null,
    prompt_id: promptId,
    offender_id: row.voter_id,
    reason,
    status: "pending",
  });
  if (error) {
    if (isMissingSchema(error)) return { error: "Apply the civic moderation migration, then reload." };
    return { error: error.message };
  }

  revalidatePath("/admin/moderation");
  revalidatePath("/elections");
  return { message: "Report filed." };
}

export async function dismissFlag(flagId: string): Promise<ModerationResult> {
  if (!isUuid(flagId)) return { error: "That report is already closed." };
  const gate = await requireModerator();
  if (!gate.admin) return { error: gate.error ?? "This page is limited to moderators and admins." };

  const { data, error } = await gate.admin
    .from("flagged_content")
    .update({ status: "dismissed" })
    .eq("id", flagId)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();
  if (error) {
    if (isMissingSchema(error)) return { error: "Apply the civic moderation migration, then reload." };
    return { error: error.message };
  }
  if (!data) return { error: "That report is already closed." };

  revalidatePath("/admin/moderation");
  return { message: "Report dismissed." };
}

export async function hideReportedPrompt(flagId: string): Promise<ModerationResult> {
  if (!isUuid(flagId)) return { error: "That report is already closed." };
  const gate = await requireModerator();
  if (!gate.admin) return { error: gate.error ?? "This page is limited to moderators and admins." };

  const flag = await gate.admin
    .from("flagged_content")
    .select("id, prompt_id, status")
    .eq("id", flagId)
    .maybeSingle();
  if (flag.error) {
    if (isMissingSchema(flag.error)) return { error: "Apply the civic moderation migration, then reload." };
    return { error: flag.error.message };
  }
  const row = flag.data as { id: string; prompt_id: string | null; status: string } | null;
  if (!row || row.status !== "pending") return { error: "That report is already closed." };
  if (!row.prompt_id) return { error: "This report is not tied to an agenda prompt." };

  const hidden = await gate.admin
    .from("community_prompts")
    .update({ is_hidden: true } as never)
    .eq("id", row.prompt_id);
  if (hidden.error) {
    if (isMissingSchema(hidden.error) || /is_hidden/i.test(hidden.error.message)) {
      return { error: "Apply the agenda moderation migration, then hide again." };
    }
    return { error: hidden.error.message };
  }

  await gate.admin.from("flagged_content").update({ status: "dismissed" }).eq("id", flagId);
  refreshArena();
  return { message: "Prompt hidden from the Agenda Queue." };
}

export async function banUser(flagId: string, offenderId: string): Promise<ModerationResult> {
  if (!isUuid(flagId) || !isUuid(offenderId)) return { error: "That report is already closed." };
  const gate = await requireModerator();
  if (!gate.admin) return { error: gate.error ?? "This page is limited to moderators and admins." };

  const flag = await gate.admin
    .from("flagged_content")
    .select("id, offender_id, status")
    .eq("id", flagId)
    .maybeSingle();
  if (flag.error) return { error: flag.error.message };
  const row = flag.data as { id: string; offender_id: string; status: string } | null;
  if (!row || row.status !== "pending") return { error: "That report is already closed." };
  if (row.offender_id !== offenderId) return { error: "That report does not match this account." };

  const now = new Date().toISOString();
  const banned = await gate.admin.from("profiles").update({ is_banned: true }).eq("id", offenderId);
  if (banned.error) return { error: banned.error.message };

  const cancelPatch = { status: "cancelled" as const, updated_at: now };
  const opened = await gate.admin
    .from("arena_debates")
    .update(cancelPatch)
    .eq("candidate_a_id", offenderId)
    .in("status", ["open_challenge", "active"]);
  if (opened.error) return { error: opened.error.message };
  const challenged = await gate.admin
    .from("arena_debates")
    .update(cancelPatch)
    .eq("candidate_b_id", offenderId)
    .in("status", ["open_challenge", "active"]);
  if (challenged.error) return { error: challenged.error.message };

  const closed = await gate.admin
    .from("flagged_content")
    .update({ status: "banned" })
    .eq("offender_id", offenderId)
    .eq("status", "pending");
  if (closed.error) return { error: closed.error.message };

  refreshArena();
  return { message: "Account banned." };
}
