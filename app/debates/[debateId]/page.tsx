import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CountdownTimer } from "@/app/components/countdown-timer";
import { RealtimeDebateListener } from "@/app/components/realtime-debate-listener";
import { RoundTranscript } from "@/components/debates/RoundTranscript";
import { TownHall } from "@/components/platform/TownHall";
import { loadTownHalls } from "@/lib/platform/town-hall";
import { loadProfile, platformAdmin } from "@/lib/platform/records";
import { ArenaDebateRoom } from "./arena-room";
import { isOfficialResolutionDue, resolveDebate } from "@/lib/actions/debate-resolution";
import { ClashExperience } from "./clash-experience";
import { isUuid } from "@/lib/arena/display";
import { loadClashRoom } from "@/lib/debates/load-clash-room";
import { loadDebateComments } from "@/lib/comments";
import { createServerSupabase } from "@/lib/db/supabase-server";
import { roundPairs, turnFor, type ArgumentRow } from "@/lib/debates/round-state";
import { TOTAL_ROUNDS } from "@/lib/arena/time";
import { displayTally } from "@/lib/vote-weight";
import { submitArgument } from "./actions";
import { DebateView } from "./debate-view";
import { SpectatorBallot } from "./spectator-ballot";

type ActiveDebatePageProps = {
  params: Promise<{ debateId: string }>;
};

type DebateRow = {
  id: string;
  topic: string;
  status: string;
  expires_at: string | null;
  elo_applied_at?: string | null;
  election_id: string | null;
  election_question_id: string | null;
  district_id: string | null;
  candidate_a_id: string | null;
  candidate_b_id: string | null;
  candidate_a_argument: string | null;
  candidate_b_argument: string | null;
  winner_id: string | null;
  judge_reasoning?: string | null;
  candidate_a_votes: number;
  candidate_b_votes: number;
  candidate_a_weighted_votes?: number | null;
  candidate_b_weighted_votes?: number | null;
  current_round?: number | null;
};

export const metadata: Metadata = {
  title: "Active Debate · WHERE 2 RUN",
  description: "The live floor for an accepted challenge.",
};

function statusLabel(status: string) {
  if (!status) return "Active";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function concludedOutcome(debate: DebateRow) {
  if (debate.winner_id && debate.winner_id === debate.candidate_a_id) {
    return "Candidate A is the winner";
  }
  if (debate.winner_id && debate.winner_id === debate.candidate_b_id) {
    return "Candidate B is the winner";
  }
  return "Tie";
}

export default async function ActiveDebatePage({ params }: ActiveDebatePageProps) {
  const { debateId } = await params;
  if (!isUuid(debateId)) notFound();

  const clash = await loadClashRoom(debateId);
  if (clash) return <ClashExperience view={clash} />;

  const supabase = await createServerSupabase();
  const debateColumns =
    "id, topic, status, expires_at, elo_applied_at, election_id, election_question_id, district_id, candidate_a_id, candidate_b_id, candidate_a_argument, candidate_b_argument, winner_id, judge_reasoning, candidate_a_votes, candidate_b_votes, candidate_a_weighted_votes, candidate_b_weighted_votes, current_round";
  let { data, error } = await supabase
    .from("debates")
    .select(debateColumns)
    .eq("id", debateId)
    .maybeSingle();

  if (
    error &&
    (error.code === "42703" ||
      error.code === "PGRST204" ||
      /candidate_[ab]_argument/i.test(error.message ?? ""))
  ) {
    const fallback = await supabase
      .from("debates")
      .select(
        "id, topic, status, expires_at, elo_applied_at, election_id, election_question_id, district_id, candidate_a_id, candidate_b_id, current_round",
      )
      .eq("id", debateId)
      .maybeSingle();
    data = fallback.data
      ? {
          ...fallback.data,
          candidate_a_argument: null,
          candidate_b_argument: null,
          winner_id: null,
          judge_reasoning: null,
          candidate_a_votes: 0,
          candidate_b_votes: 0,
          candidate_a_weighted_votes: 0,
          candidate_b_weighted_votes: 0,
          election_id: (fallback.data as { election_id?: string | null }).election_id ?? null,
          district_id: (fallback.data as { district_id?: string | null }).district_id ?? null,
          elo_applied_at: (fallback.data as { elo_applied_at?: string | null }).elo_applied_at ?? null,
        }
      : null;
    error = fallback.error;
  }

  if (error || !data) {
    return <ArenaDebateRoom debateId={debateId} />;
  }
  let debate = data as DebateRow;

  if (isOfficialResolutionDue(debate)) {
    try {
      await resolveDebate(debate.id);
      const refreshed = await supabase
        .from("debates")
        .select(debateColumns)
        .eq("id", debate.id)
        .maybeSingle();
      if (!refreshed.error && refreshed.data) debate = refreshed.data as DebateRow;
    } catch {
      // The floor stays readable when the judge cannot run.
    }
  }

  let prompt = debate.topic.trim();
  if (debate.election_question_id) {
    const { data: question } = await supabase
      .from("election_questions")
      .select("prompt")
      .eq("id", debate.election_question_id)
      .maybeSingle();
    const questionPrompt = (question as { prompt?: string } | null)?.prompt?.trim();
    if (questionPrompt) prompt = questionPrompt;
  }

  const { data: argumentData, error: argumentError } = await supabase
    .from("arguments")
    .select("author_id, round_number, content")
    .eq("debate_id", debateId)
    .order("round_number", { ascending: true })
    .order("created_at", { ascending: true });
  if (argumentError) throw new Error(argumentError.message);

  const argumentRows = (argumentData ?? []) as ArgumentRow[];
  const roundState = {
    candidate_a_id: debate.candidate_a_id,
    candidate_b_id: debate.candidate_b_id,
    current_round: debate.current_round ?? 1,
    candidate_a_argument: debate.candidate_a_argument,
    candidate_b_argument: debate.candidate_b_argument,
  };
  const rounds = roundPairs(argumentRows, roundState);
  const turn = turnFor(argumentRows, roundState);

  const comments = await loadDebateComments(debateId);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const halls = await loadTownHalls([debateId]).catch(() => new Map());
  let voterVerified = false;
  if (user?.id) {
    const profile = await loadProfile(platformAdmin(), user.id).catch(() => null);
    voterVerified = profile?.is_verified === true || profile?.tier2_status === "verified";
  }

  const isCandidateA = user?.id != null && user.id === debate.candidate_a_id;
  const isCandidateB = user?.id != null && user.id === debate.candidate_b_id;
  const isCandidateATurn = turn === "a";
  const isCandidateBTurn = turn === "b";
  const isMyTurn =
    (isCandidateA && isCandidateATurn) || (isCandidateB && isCandidateBTurn);
  const isSeatedCandidate = isCandidateA || isCandidateB;

  const candidateAId = debate.candidate_a_id;
  const candidateBId = debate.candidate_b_id;
  const isCompleted = debate.status === "completed" || debate.status === "resolved";
  const finalTally = displayTally(
    { a: debate.candidate_a_votes, b: debate.candidate_b_votes },
    {
      a: debate.candidate_a_weighted_votes ?? 0,
      b: debate.candidate_b_weighted_votes ?? 0,
    },
  );
  const ballotOpen = debate.status === "voting" && Boolean(candidateAId && candidateBId);

  let aVotes = 0;
  let bVotes = 0;
  let votedCandidateId: string | null = null;

  if (ballotOpen && candidateAId && candidateBId) {
    const [aCount, bCount, ownVote] = await Promise.all([
      supabase
        .from("votes")
        .select("id", { count: "exact", head: true })
        .eq("debate_id", debateId)
        .eq("candidate_id", candidateAId)
        .is("voided_at", null),
      supabase
        .from("votes")
        .select("id", { count: "exact", head: true })
        .eq("debate_id", debateId)
        .eq("candidate_id", candidateBId)
        .is("voided_at", null),
      user
        ? supabase
            .from("votes")
            .select("candidate_id")
            .eq("debate_id", debateId)
            .eq("voter_id", user.id)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
    ]);

    if (aCount.error) throw new Error(aCount.error.message);
    if (bCount.error) throw new Error(bCount.error.message);
    if (ownVote.error) throw new Error(ownVote.error.message);

    aVotes = aCount.count ?? 0;
    bVotes = bCount.count ?? 0;
    votedCandidateId =
      (ownVote.data as { candidate_id: string } | null)?.candidate_id ?? null;
  }

  const hasVoted = votedCandidateId !== null;
  const totalVotes = aVotes + bVotes;
  const aShare = totalVotes === 0 ? 0 : Math.round((aVotes / totalVotes) * 100);
  const bShare = totalVotes === 0 ? 0 : 100 - aShare;

  return (
    <main className="flex min-h-full w-full flex-1 flex-col bg-stone-50 text-stone-900">
      <RealtimeDebateListener debateId={debateId} />
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-10 pb-16">
        <header>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-stone-600">
            {debate.status === "resolved" ? "Resolved debate" : isCompleted ? "Completed debate" : "Active debate"}
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-stone-900">
            {prompt || "Untitled question"}
          </h1>
        </header>

        <section
          aria-label="Debate status"
          className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gold/50 bg-white px-5 py-4"
        >
          <div>
            <p className="text-[11px] font-medium uppercase tracking-widest text-stone-600">
              Status
            </p>
            <p className="mt-1 text-sm font-medium text-amber-800">{statusLabel(debate.status)}</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-medium uppercase tracking-widest text-stone-600">
              24-hour expiration
            </p>
            <p className="mt-1 font-mono text-sm tabular-nums text-stone-900">
              <CountdownTimer expiresAt={debate.expires_at ?? ""} />
            </p>
          </div>
        </section>

        <section aria-label="Argument stage" className="mt-8">
          {isCompleted ? (
            <div className="flex flex-col gap-4">
              <div
                role="status"
                className="rounded-xl border-2 border-gold bg-gold/10 px-6 py-6 text-center"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-800">
                  Debate Concluded
                </p>
                <p className="mt-3 font-display text-2xl font-semibold tracking-tight text-stone-900">
                  {concludedOutcome(debate)}
                </p>
                {debate.judge_reasoning?.trim() ? (
                  <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-stone-900/80">
                    {debate.judge_reasoning.trim()}
                  </p>
                ) : null}
              </div>
              <RoundTranscript
                rounds={rounds}
                aVotes={finalTally.primary.a}
                bVotes={finalTally.primary.b}
                weighted={finalTally.weighted}
              />
            </div>
          ) : debate.status === "voting" ? (
            <div className="flex flex-col gap-4">
              <p
                role="status"
                className="rounded-xl border border-gold/40 bg-white px-5 py-4 text-sm font-medium text-amber-800"
              >
                Voting is now open
              </p>
              <RoundTranscript rounds={rounds} />
              {ballotOpen && candidateAId && candidateBId && !isSeatedCandidate ? (
                <SpectatorBallot
                  debateId={debateId}
                  candidateAId={candidateAId}
                  candidateBId={candidateBId}
                  hasVoted={hasVoted}
                  votedCandidateId={votedCandidateId}
                  aVotes={aVotes}
                  bVotes={bVotes}
                  aShare={aShare}
                  bShare={bShare}
                />
              ) : null}
            </div>
          ) : (
            <>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-stone-600">
                Argument stage
              </h2>
              <div className="mt-4">
                <RoundTranscript
                  rounds={rounds}
                  activeRound={debate.current_round ?? 1}
                />
              </div>

              {isMyTurn ? (
                <form
                  action={submitArgument.bind(null, debateId)}
                  className="mt-4 rounded-xl border border-dashed border-gold/40 bg-white px-5 py-5"
                >
                  <label htmlFor="argument-draft" className="text-sm font-medium text-stone-900">
                    Submit an argument
                  </label>
                  <textarea
                    id="argument-draft"
                    name="argument"
                    rows={4}
                    placeholder="Write your argument…"
                    className="mt-3 w-full resize-y rounded-md border border-gold/40 bg-white px-4 py-3 text-sm text-stone-900 outline-none placeholder:text-stone-400 focus-visible:ring-2 focus-visible:ring-gold/60"
                  />
                  <button
                    type="submit"
                    className="mt-3 rounded-md border border-gold/50 px-4 py-2 text-[11px] font-medium uppercase tracking-widest text-amber-800 transition-colors duration-200 hover:bg-stone-100"
                  >
                    Submit argument
                  </button>
                </form>
              ) : isSeatedCandidate ? (
                <p
                  role="status"
                  className="mt-4 rounded-xl border border-gold/40 bg-white px-5 py-4 text-sm font-medium text-amber-800"
                >
                  {turn === "complete"
                    ? "Both arguments are in. Advancing the debate..."
                    : `Waiting for opponent's response... (${Math.min(debate.current_round ?? 1, TOTAL_ROUNDS)} of ${TOTAL_ROUNDS})`}
                </p>
              ) : null}
            </>
          )}
        </section>

        <div id="questions">
          <TownHall
            debateId={debateId}
            questions={halls.get(debateId) ?? []}
            viewerId={user?.id ?? null}
            verified={voterVerified}
            candidateAId={debate.candidate_a_id ?? ""}
            candidateBId={debate.candidate_b_id}
          />
        </div>
      </div>

      <DebateView
        debateId={debateId}
        comments={comments}
        votingOpen={debate.status === "voting"}
      />
    </main>
  );
}
