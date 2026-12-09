export type IdeologyVector = number[];

export type StanceAxis =
  | "economy"
  | "foreign_policy"
  | "social"
  | "environment"
  | "immigration";

export type StanceVector = Record<StanceAxis, number>;

export type VerificationTier =
  | "unverified"
  | "phone_verified"
  | "voter_verified"
  | "candidate_verified";

export type DistrictLevel = "local" | "state" | "federal" | string;

export type DebateStatus =
  | "waiting"
  | "matching"
  | "in_progress"
  | "active"
  | "live"
  | "voting"
  | "concluded"
  | "completed"
  | "resolved"
  | "expired";

export interface District {
  id: string;
  name: string;
  level: DistrictLevel;
  pvi_score: number | null;
  historical_lean: string | null;
  ocd_id?: string | null;
  median_ideology_vector: IdeologyVector | string | null;
  zip_code: string | null;
  state: string | null;
  created_at: string;
  updated_at: string;
}

export type CandidateTier = "pundit" | "declared_candidate" | "frontrunner";

export type PrimaryParty = "democrat" | "republican";

export type PromptStatus = "open" | "locked" | "concluded";

export type ArenaDebateStatus =
  | "open_challenge"
  | "active"
  | "concluded"
  | "cancelled"
  | "pending_acceptance";

export type AccountProfile = {
  id: string;
  email: string | null;
  full_name: string | null;
  verification_tier: string | null;
  stripe_account_id: string | null;
  stripe_onboarding_complete: boolean;
  /** Stripe Identity status. verified unlocks Tier 2 jury rights. */
  tier2_status: "unverified" | "pending" | "verified" | string;
  stripe_identity_session_id: string | null;
  identity_verified_at: string | null;
  ideology_x: number | null;
  ideology_y: number | null;
  /** Match confidence from 0 to 1. Onboarding files 0.68. */
  confidence_score?: number | null;
  /** Five-digit ZIP used for local ballot access. */
  voting_zip_code?: string | null;
  /** Congressional / local district code from address resolution. */
  district_code?: string | null;
  onboarding_completed: boolean;
  /** Stripe KYC. Required to rank or claim candidate status. */
  is_verified: boolean;
  legal_name: string | null;
  display_name: string | null;
  candidate_tier: CandidateTier | string;
  is_synthetic: boolean;
  synthetic_key: string | null;
  /** Private ciphertext. Do not select for public pages. */
  residential_address: string | null;
  state_code: string | null;
  congressional_district: string | null;
  state_leg_district_upper: string | null;
  state_leg_district_lower: string | null;
  county: string | null;
  municipality: string | null;
  ocd_ids: string[];
  is_banned: boolean;
  is_admin: boolean;
  avatar_url: string | null;
  /** Short public biography shown on the candidate profile. */
  bio: string | null;
  party?: string | null;
  office?: string | null;
  candidate_stage?: string | null;
  district_votes?: number | null;
  escrow_pledged?: number | string | null;
  escrow_target?: number | string | null;
  created_at: string | null;
  updated_at: string | null;
};

export interface Primary {
  id: string;
  party: PrimaryParty | string;
  office_name: string;
  /** Nationwide ballot label; defaults to US Senate for 50-state rows. */
  office?: string | null;
  state: string;
  district: string | null;
  ocd_id: string;
  baseline_x: number;
  baseline_y: number;
  slug: string;
  general_slug: string;
  level: "federal" | "state" | "local" | string;
  cycle_year: number;
  primary_date: string;
  general_election_date: string | null;
  /** Calendar election day for nationwide seed rows. */
  election_date?: string | null;
  term_length_years: number;
  senate_class: number | null;
  status: "active" | "frozen" | string;
  title?: string | null;
  filing_fee_cents?: number | null;
  filing_deadline?: string | null;
  partisan_lean?: string | null;
  incumbent_status?: string | null;
  general_outlook_tier?: "Longshot" | "Competitive" | "Strong Favorite" | string | null;
  general_win_range?: string | null;
  pool_total_cents?: number | null;
  pool_split_json?: { "1st"?: number; "2nd"?: number; "3rd"?: number } | null;
  /** Economic [-1,1]: -1 Redistribution → +1 Free-Market. External research only. */
  ideology_x?: number | null;
  /** Social & Governance [-1,1]: -1 Progressive → +1 Traditional. External research only. */
  ideology_y?: number | null;
  ideology_source?: string | null;
  electoral_viability_score?: number | null;
  incumbent_cfscore?: number | null;
  is_open_seat?: boolean;
  uncontested_last_cycle?: boolean;
  incumbent_drift?: boolean;
  created_at: string;
}

export interface PrimaryPledge {
  id: string;
  primary_id: string;
  candidate_id: string | null;
  donor_id: string;
  donor_type: "individual" | "pac" | "civic_sponsor" | string;
  amount_cents: number;
  status: "pledged" | "released" | "refunded" | string;
  created_at: string;
}

export interface CivicDebateEvaluation {
  id: string;
  debate_id: string;
  candidate_id: string;
  policy_specificity: number;
  prompt_directness: number;
  evidence_civic_tone: number;
  total_score: number;
  source: "openai" | "heuristic" | string;
  created_at: string;
}

export interface PrimaryQuestion {
  id: string;
  primary_id: string;
  prompt: string;
  kind: "community" | "debate" | string;
  created_at: string;
}

export interface PrimaryStanding {
  id: string;
  user_id: string;
  primary_id: string;
  civic_standing: number;
  debates_count: number;
  debates_logged: number;
  policy_consistency: number;
  ties: number;
  /** Dollars pledged to this candidate in this primary. */
  pledged_war_chest: number | string;
  /** Dollars from accepted PACs and unions. */
  institutional_war_chest?: number | string | null;
  is_nominee: boolean;
  created_at: string;
  updated_at: string;
}

export interface CandidatePlatform {
  user_id: string;
  primary_id: string;
  manifesto: string;
  key_policies: string[];
  updated_at: string;
}

export interface VolunteerSignup {
  id: string;
  campaign_user_id: string;
  volunteer_user_id: string;
  primary_id: string;
  status: "pending" | "accepted" | "declined" | "contacted" | "enlisted" | string;
  created_at: string;
}

export interface DebatePrompt {
  id: string;
  primary_id: string;
  author_id: string | null;
  author_kind: "user" | "ai" | string;
  prompt_text: string;
  stance_text: string;
  ideology_x: number;
  ideology_y: number;
  status: PromptStatus | string;
  source_prompt_id: string | null;
  created_at: string;
}

export interface CommunityPromptRow {
  id: string;
  primary_id: string;
  voter_id: string | null;
  entity_id?: string | null;
  title: string;
  content: string;
  upvote_count: number;
  created_at: string;
  /** Set by moderation hide actions; Agenda Queue loaders omit hidden prompts. */
  is_hidden?: boolean;
}

export interface PromptUpvote {
  prompt_id: string;
  voter_id: string;
  created_at: string;
}

export interface ConstituentQuestion {
  id: string;
  debate_id: string;
  voter_id: string;
  content: string;
  created_at: string;
}

export interface ConstituentQuestionVote {
  question_id: string;
  voter_id: string;
  created_at: string;
}

export interface CandidateAnswer {
  id: string;
  question_id: string;
  candidate_id: string;
  content: string;
  created_at: string;
}

export interface ArenaDebate {
  id: string;
  primary_id: string;
  prompt_id: string;
  candidate_a_id: string;
  candidate_b_id: string | null;
  stance_a: string;
  stance_b: string | null;
  seat_locked_until: string | null;
  /** opening, rebuttal, or closed. */
  clash_stage?: "opening" | "rebuttal" | "closed" | string | null;
  /** End of the 48-hour rebuttal and Q&A window. */
  rebuttal_expires_at?: string | null;
  /** When a human opening may be claimed by a same-party synthetic partner. */
  bot_spar_at: string | null;
  /** Soapbox stump speech this challenge answers. Null for Arena-native seats. */
  source_post_id: string | null;
  /** Acceptance deadline for a Soapbox challenge. */
  expires_at: string | null;
  /** Last completed round in the four-round exchange. */
  exchange_round?: number | null;
  round_transcript?: { round: number; author_id: string; content: string }[] | null;
  status: ArenaDebateStatus | string;
  winner_id: string | null;
  is_tie: boolean;
  /** Internal. Do not select for client responses. */
  candidate_a_score: number | null;
  /** Internal. Do not select for client responses. */
  candidate_b_score: number | null;
  /** Public civic rubric for candidate A (Clash UI). */
  rubric_a?: {
    policy_specificity?: number;
    prompt_directness?: number;
    evidence_civic_tone?: number;
    total?: number;
  } | null;
  /** Public civic rubric for candidate B (Clash UI). */
  rubric_b?: {
    policy_specificity?: number;
    prompt_directness?: number;
    evidence_civic_tone?: number;
    total?: number;
  } | null;
  elo_delta_a?: number | null;
  elo_delta_b?: number | null;
  created_at: string;
  updated_at: string;
}

export interface SoapboxPost {
  id: string;
  author_id: string;
  content: string;
  tags: string[];
  upvote_count: number;
  /** Transparency posts from accepted institutional pledges stay on the Soapbox. */
  locked?: boolean;
  created_at: string;
}

export interface EntityRow {
  id: string;
  slug: string;
  name: string;
  kind: "pac" | "union" | string;
  summary: string;
  steward_id: string | null;
  created_at: string;
}

export interface InstitutionalPledge {
  id: string;
  entity_id: string;
  candidate_id: string;
  primary_id: string | null;
  amount: number | string;
  status: "pending" | "accepted" | "rejected" | string;
  created_at: string;
}

export interface EntityEndorsement {
  id: string;
  entity_id: string;
  candidate_id: string;
  primary_id: string | null;
  statement: string;
  created_at: string;
}

export interface PlatformPledge {
  id: string;
  donor_id: string;
  candidate_id: string;
  primary_id: string | null;
  amount: number | string;
  source: "grassroots" | "institutional" | string;
  status: "pledged" | "accepted" | "rejected" | "refunded" | string;
  entity_id: string | null;
  created_at: string;
}

export interface CivicCredit {
  user_id: string;
  balance: number | string;
  updated_at: string;
}

export interface GauntletStance {
  id: string;
  user_id: string;
  primary_id: string;
  prompt_id: string;
  content: string;
  created_at: string;
}

export interface SoapboxVote {
  post_id: string;
  voter_id: string;
  direction: number;
  created_at: string;
}

export interface ArenaDebatePrimary {
  debate_id: string;
  primary_id: string;
  created_at: string;
}

export interface DebateComment {
  id: string;
  debate_id: string;
  author_id: string;
  body: string;
  created_at: string;
}

export interface DebateLike {
  id: string;
  debate_id: string;
  user_id: string;
  supported_id: string;
  created_at: string;
}

export type FlagStatus = "pending" | "dismissed" | "banned";

export interface FlaggedContent {
  id: string;
  reporter_id: string;
  debate_id: string | null;
  prompt_id?: string | null;
  offender_id: string;
  reason: string;
  status: FlagStatus | string;
  created_at: string;
}

export interface UserProfile {
  id: string;
  username: string;
  ideology_vector: IdeologyVector | string | null;
  target_district_id: string | null;
  viability_score: number;
  tier: string | null;
  is_verified: boolean;
  verification_tier: VerificationTier | string;
  ocd_identifiers: string[];
  /** Permanent physical ballot OCD-IDs. Blue Cards. */
  home_ocd_ids: string[];
  /** Dynamically sorted ideological OCD-IDs. Red Cards. */
  matched_ocd_ids: string[];
  tier_2_verified: boolean;
  residency_state: string | null;
  residency_zip: string | null;
  is_eligible_federal: boolean;
  is_eligible_local: boolean;
  elo_rating: number;
  stance_vector: string | number[] | null;
  created_at: string;
  updated_at: string;
}

export interface Debate {
  id: string;
  district_id: string | null;
  election_id: string | null;
  election_question_id: string | null;
  topic: string;
  candidate_a_id: string | null;
  candidate_b_id: string | null;
  candidate_a_argument: string | null;
  candidate_b_argument: string | null;
  winner_id: string | null;
  /** Competitive-rubric paragraph from the adjudication model. */
  judge_reasoning?: string | null;
  /** Raw ballots, one each. */
  candidate_a_votes: number;
  candidate_b_votes: number;
  /** Weighted totals (verified constituents count 3). 0 and 0 means not tallied. */
  candidate_a_weighted_votes?: number;
  candidate_b_weighted_votes?: number;
  status: DebateStatus | string;
  current_round: number;
  expires_at: string;
  elo_applied_at: string | null;
  /** Set when ratings and match history have been written. */
  resolved_at: string | null;
  created_at: string;
}

export type FilingTreasurerRequirements = {
  form?: string;
  office?: string;
  notes?: string;
  steps?: string[];
};

export type FilingRequirements = {
  jurisdiction?: string;
  office?: string;
  level?: string;
  state?: string;
  filing_deadline?: string;
  residency_deadline?: string;
  residency?: string;
  petition_signatures?: number | string;
  filing_fee?: string;
  ballot_access?: string[];
  treasurer?: FilingTreasurerRequirements;
  source?: string;
};

export interface Election {
  id: string;
  slug: string;
  office_name: string;
  median_voter_vector: IdeologyVector | string | null;
  /** Republican primary electorate, six civic axes in [0, 1]. */
  primary_rep_vector?: IdeologyVector | string | null;
  /** Democratic primary electorate, six civic axes in [0, 1]. */
  primary_dem_vector?: IdeologyVector | string | null;
  /** General-election electorate, six civic axes in [0, 1]. */
  general_vector?: IdeologyVector | string | null;
  /** Partisan lean from −1 (deep D) to +1 (deep R). */
  pvi_score?: number | null;
  incumbent_name: string | null;
  filing_requirements: FilingRequirements | Record<string, unknown>;
  district_id: string | null;
  /** OCD-ID for the seat. Jury eligibility compares verified divisions to this id. */
  ocd_id?: string | null;
  /** Days of district residency required before election day. */
  residency_requirement_days?: number | null;
  /** Election day. Relocation deadline subtracts residency_requirement_days from this date. */
  election_date?: string | null;
  created_at: string;
  updated_at: string;
}

export type CampaignTargetStatus = "exploring" | "relocating" | "filed";

export type CampaignEscrowStatus = "accumulating" | "verification_pending" | "released";

export interface CampaignTarget {
  id: string;
  user_id: string;
  election_id: string;
  status: CampaignTargetStatus | string;
  is_locked: boolean;
  alignment_streak: number;
  pledged_escrow: number | string;
  /** FEC candidate ID or state election board equivalent. */
  official_candidate_id: string | null;
  escrow_status: CampaignEscrowStatus | string;
  committee_name: string | null;
  /** Private storage path of the Statement of Candidacy PDF. */
  candidacy_document_url: string | null;
  /** ActBlue or WinRed page used once escrow is released. */
  donation_url: string | null;
  created_at: string;
}

export interface Argument {
  id: string;
  debate_id: string;
  author_id: string;
  round_number: number;
  content: string;
  consistency_score: number | null;
  consistency_critique: string | null;
  graded_at: string | null;
  created_at: string;
}

export type DebateEvaluationStatus = "evaluated" | "appealed" | "locked";

export interface DebateEvaluation {
  id: string;
  debate_id: string;
  candidate_id: string;
  primary_score: number | string;
  confidence_score: number | string;
  rubric_flag: string | null;
  addendum_text: string | null;
  ensemble_result: boolean | null;
  status: DebateEvaluationStatus | string;
  elo_rating?: number | null;
  created_at: string;
  updated_at: string;
}

export type JuryAppealStatus = "pending" | "upheld" | "overturned" | "dismissed";

export interface JuryAppeal {
  id: string;
  debate_id: string;
  /** Legacy civic-gated vote. Null on outcome-contest filings. */
  voter_id: string | null;
  /** True validates the argument. False rejects it. Null on outcome-contest filings. */
  vote_direction: boolean | null;
  appellant_id: string | null;
  reason: string | null;
  status: JuryAppealStatus | string | null;
  created_at: string;
}

export interface JuryVerdict {
  id: string;
  appeal_id: string;
  juror_id: string;
  /** True overturns the contested debate outcome. */
  overturned: boolean;
  created_at: string;
}

export interface Vote {
  id: string;
  debate_id: string;
  voter_id: string;
  candidate_id: string;
  /** Set when a ballot is later withdrawn. */
  voided_at?: string | null;
  created_at: string;
}

export interface UserIdeology {
  user_id: string;
  /** Three-axis stance `{ economic, social, governance }` in [-1, 1], or a numeric vector. */
  vector_data:
    | IdeologyVector
    | {
        economic?: number;
        social?: number;
        governance?: number;
        townhall?: {
          answers: { id: string; score: number; weight: string }[];
        };
        calibration?: {
          answered: string[];
        };
      }
    | string
    | null;
  scores: Record<string, number> | number[] | Record<string, unknown>;
  updated_at: string;
}

export interface TournamentParticipant {
  id: string;
  user_id: string;
  election_id: string;
  elo_rating: number;
  matches_played: number;
  created_at: string;
  updated_at: string;
}

export interface DebateVote {
  id: string;
  debate_id: string;
  /** Spectator who cast the response. */
  user_id: string | null;
  spectator_id: string;
  voted_for_user_id: string;
  /** Physical district this response is about. */
  district_id: string | null;
  /** Election question this response is about. */
  topic_id: string | null;
  /** The spectator's selection. Not a debate verdict. */
  selection: string | null;
  created_at: string;
}

export interface Comment {
  id: string;
  debate_id: string;
  author_id: string;
  body: string;
  created_at: string;
  ai_stance_score: number | string | null;
}

export type CommentWithAuthor = Comment & {
  author: Pick<UserProfile, "id" | "username"> | null;
};

export interface Pledge {
  id: string;
  candidate_id: string;
  donor_id: string | null;
  amount: number | string;
  donor_name: string;
  message: string | null;
  created_at: string;
}

export type CampaignPledgeStatus =
  | "pending"
  | "held"
  | "released"
  | "disbursed"
  | "captured"
  | "failed"
  | "canceled";

export interface CampaignPledge {
  id: string;
  /** Constituent who authorized the hold. */
  user_id?: string | null;
  donor_id: string;
  candidate_id: string;
  election_id: string;
  /** Locked campaign_targets row funded by this hold. */
  target_id?: string | null;
  amount: number | string;
  unlock_condition: string | null;
  debate_id?: string | null;
  stripe_customer_id: string | null;
  stripe_payment_method_id: string | null;
  stripe_setup_intent_id: string | null;
  /** Checkout Session that collected the funds. Null for cardless or vaulted pledges. */
  stripe_session_id?: string | null;
  status: CampaignPledgeStatus | string;
  disbursed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export type EscrowPledgeStatus = "vaulted" | "captured" | "failed" | "canceled";

export interface EscrowPledge {
  id: string;
  voter_id: string;
  election_id: string;
  pledged_amount: number | string;
  stripe_setup_intent_id: string;
  stripe_customer_id: string;
  stripe_payment_method_id: string | null;
  status: EscrowPledgeStatus | string;
  mandate_accepted_at: string;
  created_at: string;
  updated_at: string;
}

export interface Tier2Verification {
  user_id: string;
  /** AES-256-GCM ciphertext. Never returned to the client. */
  verified_address: string;
  ocd_ids: string[];
  verified_at: string;
}

export type Tier2RequestStatus = "pending" | "approved" | "rejected";

/** A document-based residency claim awaiting review (not a verification). */
export interface Tier2VerificationRequest {
  id: string;
  user_id: string;
  ocd_id: string;
  document_type: string;
  status: Tier2RequestStatus | string;
  created_at: string;
  reviewed_at: string | null;
}

export type CivicDataSource = "google_civic" | "democracy_works";
export type CivicCycleLevel = "federal" | "state" | "municipal";
export type Tier3ClaimStatus = "pending" | "submitted" | "matched" | "rejected";
export type GovernmentIdStatus = "unsubmitted" | "submitted" | "matched" | "rejected";
export type ReportTargetKind = "argument" | "vote" | "debate";
export type ReportReason = "bad_faith" | "spam" | "abandoned" | "off_platform" | "other";
export type ReportStatus = "open" | "queued" | "upheld" | "dismissed";
export type ArbitrationKind = "flagged_vote" | "bad_faith_argument" | "abandoned_debate";
export type ArbitrationStatus = "open" | "upheld" | "dismissed";
export type NotificationKind = "debate_countdown" | "local_challenge" | "digest";

export type UserNotificationType =
  | "pledge_received"
  | "coalition_invite"
  | "challenge_received"
  | "payout_disbursed"
  | "pledge_funded";

export interface UserNotification {
  id: string;
  user_id: string;
  type: UserNotificationType | string;
  reference_id: string | null;
  message: string;
  read_at: string | null;
  created_at: string;
}

export type ArenaNotificationType =
  | "challenge_accepted"
  | "debate_concluded"
  | "seat_expiring_soon";

export interface ArenaNotification {
  id: string;
  user_id: string;
  type: ArenaNotificationType | string;
  debate_id: string;
  is_read: boolean;
  created_at: string;
}

export interface ElectionCycle {
  id: string;
  source: CivicDataSource | string;
  external_id: string;
  name: string;
  election_day: string;
  ocd_id: string;
  level: CivicCycleLevel | string;
  election_id: string | null;
  raw: Record<string, unknown>;
  synced_at: string;
}

export interface Tier3Verification {
  user_id: string;
  claimed_candidate_id: string | null;
  claim_status: Tier3ClaimStatus | string;
  government_id_reference: string | null;
  government_id_status: GovernmentIdStatus | string;
  ballot_name: string | null;
  ballot_ocd_id: string | null;
  ballot_source: string | null;
  ballot_cross_reference: Record<string, unknown>;
  submitted_at: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CommunityReport {
  id: string;
  reporter_id: string;
  target_kind: ReportTargetKind | string;
  argument_id: string | null;
  vote_id: string | null;
  debate_id: string;
  reason: ReportReason | string;
  note: string | null;
  status: ReportStatus | string;
  created_at: string;
}

export interface ArbitrationCase {
  id: string;
  debate_id: string;
  report_id: string | null;
  kind: ArbitrationKind | string;
  status: ArbitrationStatus | string;
  holds_elo: boolean;
  reviewer_id: string | null;
  resolution_note: string | null;
  opened_at: string;
  resolved_at: string | null;
}

export interface NotificationDispatch {
  id: string;
  kind: NotificationKind | string;
  debate_id: string | null;
  recipient_id: string;
  ocd_id: string | null;
  sent_at: string;
}

export interface Candidate {
  id: string;
  display_name: string;
  office_sought: string | null;
  bio: string | null;
  residency_state: string | null;
  ideology_vector: IdeologyVector | string;
  /** Nationwide primary this ticket is filed in. */
  primary_id?: string | null;
  /** 2D matching coordinate, e.g. { x, y }. */
  ideological_vector?: { x: number; y: number } | Record<string, unknown> | null;
  pac_agreement_accepted: boolean;
  pac_agreement_accepted_at: string | null;
  /** Campaign manager who filed a tier-3 claim on this seeded ticket. */
  claimed_by?: string | null;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface CandidateStats {
  id: string;
  username: string;
  ideology_vector: IdeologyVector | string | null;
  target_district_id: string | null;
  viability_score: number;
  tier: string | null;
  is_verified: boolean;
  verification_tier: VerificationTier | string;
  created_at: string;
  updated_at: string;
  total_votes: number;
  debates_won: number;
  debates_played: number;
  win_percentage: number;
  total_pledged: number | string;
  elo_rating: number;
  stance_vector: string | number[] | null;
}

export interface ElectabilityScore {
  id: string;
  user_id: string;
  district_id: string;
  ideological_match_pct: number | string;
  debate_win_rate: number | string;
  total_escrow_pledged: number | string;
  legal_eligibility_integer: number;
  electability_multiplier: number | string;
  created_at: string;
  updated_at: string;
}

export interface ElectionRequirement {
  id: string;
  election_id: string;
  state: string;
  office: string;
  residency_deadline: string;
  filing_deadline: string;
  escrow_goal: number | string;
  created_at: string;
}

export type JurisdictionalLevel = "federal" | "state" | "local";

export type CivicPostStatus = "open" | "challenged" | "debating";

export type CivicStance = "Affirmative" | "Negative";

export interface CivicPost {
  id: string;
  author_id: string;
  district_id: string;
  claim: string;
  stance: string;
  argument: string;
  ideology_vector: IdeologyVector | string | null;
  status: CivicPostStatus | string;
  created_at: string;
}

export interface ElectionQuestion {
  id: string;
  election_id: string;
  author_id: string | null;
  prompt: string;
  jurisdictional_level: JurisdictionalLevel | string;
  primary_axis: string;
  applicable_ocd_ids: string[];
  information_gain_score: number | string;
  created_at: string;
}

export interface UserStance {
  id: string;
  user_id: string;
  question_id: string;
  election_id: string;
  position_score: number | string;
  position_label: string;
  primary_axis: string;
  created_at: string;
}

export type CoalitionMemberStatus = "pending" | "active";

export interface Coalition {
  id: string;
  name: string;
  charter_statement: string;
  founder_id: string;
  created_at: string;
}

export interface CoalitionMember {
  id: string;
  coalition_id: string;
  candidate_id: string;
  status: CoalitionMemberStatus | string;
  created_at: string;
}

export interface CoalitionEndorsement {
  id: string;
  endorser_id: string;
  endorsed_id: string;
  created_at: string;
}

export interface MatchedFeedPost {
  post_id?: string;
  id?: string;
  claim: string;
  argument: string;
  similarity: number | string;
}

export type PrimaryOpponentRow = {
  id: string;
  username: string;
  verification_tier: string | null;
  elo_rating: number;
  target_district_id: string | null;
  stance_vector: string | number[] | null;
  cosine_distance: number;
  similarity: number;
};

export type MatchedDistrictRow = {
  id: string;
  name: string;
  level: DistrictLevel | string;
  pvi_score: number | string | null;
  historical_lean: string | null;
  median_ideology_vector: IdeologyVector | string | null;
  zip_code: string | null;
  state: string | null;
  cosine_distance: number | string;
  similarity: number | string;
};

export type DebateCandidate = Pick<UserProfile, "id" | "username"> & {
  elo_rating?: number;
  /** Incoming coalition endorsements. Omitted or 0 when none. */
  endorsements?: number;
};

export type DebateWithCandidates = Debate & {
  candidate_a: DebateCandidate | DebateCandidate[] | null;
  candidate_b: DebateCandidate | DebateCandidate[] | null;
};

type DistrictRow = Omit<District, "median_ideology_vector"> & {
  median_ideology_vector: string | IdeologyVector | null;
};

type UserProfileRow = Omit<UserProfile, "ideology_vector"> & {
  ideology_vector: string | IdeologyVector | null;
};

type CandidateStatsRow = Omit<CandidateStats, "ideology_vector"> & {
  ideology_vector: string | IdeologyVector | null;
};

type CandidateRow = Omit<Candidate, "ideology_vector"> & {
  ideology_vector: string | IdeologyVector;
};

type DbFields<T> = { [K in keyof T]: T[K] };

type AsDbTable<
  T extends {
    Row: object;
    Insert: object;
    Update: object;
    Relationships: readonly unknown[];
  },
> = {
  Row: DbFields<T["Row"]>;
  Insert: DbFields<T["Insert"]>;
  Update: DbFields<T["Update"]>;
  Relationships: T["Relationships"];
};

/**
 * Supabase client generics require each table row to be a mapped type.
 * Interface-based rows collapse inserts to `never` and fail `next build`.
 */
export type AppDatabase = {
  public: {
    Tables: {
      [K in keyof Database["public"]["Tables"]]: AsDbTable<Database["public"]["Tables"][K]>;
    };
    Views: Database["public"]["Views"];
    Functions: Database["public"]["Functions"];
    Enums: Database["public"]["Enums"];
    CompositeTypes: Database["public"]["CompositeTypes"];
  };
};

export interface Database {
  public: {
    Tables: {
      districts: {
        Row: DistrictRow;
        Insert: Partial<DistrictRow> & Pick<DistrictRow, "name" | "level">;
        Update: Partial<DistrictRow>;
        Relationships: [];
      };
      profiles: {
        Row: AccountProfile;
        Insert: Partial<AccountProfile> & Pick<AccountProfile, "id">;
        Update: Partial<AccountProfile>;
        Relationships: [];
      };
      users: {
        Row: UserProfileRow;
        Insert: Partial<UserProfileRow> & Pick<UserProfileRow, "id" | "username">;
        Update: Partial<UserProfileRow>;
        Relationships: [];
      };
      candidates: {
        Row: CandidateRow;
        Insert: Partial<CandidateRow> & Pick<CandidateRow, "id" | "display_name" | "ideology_vector">;
        Update: Partial<CandidateRow>;
        Relationships: [
          {
            foreignKeyName: "candidates_id_fkey";
            columns: ["id"];
            isOneToOne: true;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      elections: {
        Row: Election;
        Insert: Partial<Election> & Pick<Election, "slug" | "office_name">;
        Update: Partial<Election>;
        Relationships: [
          {
            foreignKeyName: "elections_district_id_fkey";
            columns: ["district_id"];
            isOneToOne: false;
            referencedRelation: "districts";
            referencedColumns: ["id"];
          },
        ];
      };
      campaign_targets: {
        Row: CampaignTarget;
        Insert: Partial<CampaignTarget> &
          Pick<CampaignTarget, "user_id" | "election_id">;
        Update: Partial<CampaignTarget>;
        Relationships: [
          {
            foreignKeyName: "campaign_targets_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "campaign_targets_election_id_fkey";
            columns: ["election_id"];
            isOneToOne: false;
            referencedRelation: "elections";
            referencedColumns: ["id"];
          },
        ];
      };
      debates: {
        Row: Debate;
        Insert: Partial<Debate> & Pick<Debate, "topic">;
        Update: Partial<Debate>;
        Relationships: [
          {
            foreignKeyName: "debates_district_id_fkey";
            columns: ["district_id"];
            isOneToOne: false;
            referencedRelation: "districts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "debates_election_id_fkey";
            columns: ["election_id"];
            isOneToOne: false;
            referencedRelation: "elections";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "debates_candidate_a_id_fkey";
            columns: ["candidate_a_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "debates_candidate_b_id_fkey";
            columns: ["candidate_b_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      arguments: {
        Row: Argument;
        Insert: Partial<Argument> &
          Pick<Argument, "debate_id" | "author_id" | "round_number" | "content">;
        Update: Partial<Argument>;
        Relationships: [
          {
            foreignKeyName: "arguments_debate_id_fkey";
            columns: ["debate_id"];
            isOneToOne: false;
            referencedRelation: "debates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "arguments_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      debate_evaluations: {
        Row: DebateEvaluation;
        Insert: Partial<DebateEvaluation> &
          Pick<
            DebateEvaluation,
            "debate_id" | "candidate_id" | "primary_score" | "confidence_score"
          >;
        Update: Partial<DebateEvaluation>;
        Relationships: [
          {
            foreignKeyName: "debate_evaluations_debate_id_fkey";
            columns: ["debate_id"];
            isOneToOne: false;
            referencedRelation: "debates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "debate_evaluations_candidate_id_fkey";
            columns: ["candidate_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      votes: {
        Row: Vote;
        Insert: Partial<Vote> & Pick<Vote, "debate_id" | "voter_id" | "candidate_id">;
        Update: Partial<Vote>;
        Relationships: [
          {
            foreignKeyName: "votes_debate_id_fkey";
            columns: ["debate_id"];
            isOneToOne: false;
            referencedRelation: "debates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "votes_voter_id_fkey";
            columns: ["voter_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "votes_candidate_id_fkey";
            columns: ["candidate_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      user_ideologies: {
        Row: UserIdeology;
        Insert: Partial<UserIdeology> & Pick<UserIdeology, "user_id">;
        Update: Partial<UserIdeology>;
        Relationships: [
          {
            foreignKeyName: "user_ideologies_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      tournament_participants: {
        Row: TournamentParticipant;
        Insert: Partial<TournamentParticipant> &
          Pick<TournamentParticipant, "user_id" | "election_id">;
        Update: Partial<TournamentParticipant>;
        Relationships: [
          {
            foreignKeyName: "tournament_participants_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tournament_participants_election_id_fkey";
            columns: ["election_id"];
            isOneToOne: false;
            referencedRelation: "elections";
            referencedColumns: ["id"];
          },
        ];
      };
      debate_votes: {
        Row: DebateVote;
        Insert: Partial<DebateVote> &
          Pick<DebateVote, "debate_id" | "spectator_id" | "voted_for_user_id">;
        Update: Partial<DebateVote>;
        Relationships: [
          {
            foreignKeyName: "debate_votes_spectator_id_fkey";
            columns: ["spectator_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "debate_votes_voted_for_user_id_fkey";
            columns: ["voted_for_user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      comments: {
        Row: Comment;
        Insert: Partial<Comment> & Pick<Comment, "debate_id" | "author_id" | "body">;
        Update: Partial<Comment>;
        Relationships: [
          {
            foreignKeyName: "comments_debate_id_fkey";
            columns: ["debate_id"];
            isOneToOne: false;
            referencedRelation: "debates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "comments_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      pledges: {
        Row: Pledge;
        Insert: Partial<Pledge> & Pick<Pledge, "candidate_id" | "amount">;
        Update: Partial<Pledge>;
        Relationships: [
          {
            foreignKeyName: "pledges_candidate_id_fkey";
            columns: ["candidate_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "pledges_donor_id_fkey";
            columns: ["donor_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      campaign_pledges: {
        Row: CampaignPledge;
        Insert: Partial<CampaignPledge> &
          Pick<
            CampaignPledge,
            "donor_id" | "candidate_id" | "election_id" | "amount"
          >;
        Update: Partial<CampaignPledge>;
        Relationships: [
          {
            foreignKeyName: "campaign_pledges_candidate_id_fkey";
            columns: ["candidate_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "campaign_pledges_election_id_fkey";
            columns: ["election_id"];
            isOneToOne: false;
            referencedRelation: "elections";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "campaign_pledges_debate_id_fkey";
            columns: ["debate_id"];
            isOneToOne: false;
            referencedRelation: "debates";
            referencedColumns: ["id"];
          },
        ];
      };
      escrow_pledges: {
        Row: EscrowPledge;
        Insert: Partial<EscrowPledge> &
          Pick<
            EscrowPledge,
            | "voter_id"
            | "election_id"
            | "pledged_amount"
            | "stripe_setup_intent_id"
            | "stripe_customer_id"
          >;
        Update: Partial<EscrowPledge>;
        Relationships: [
          {
            foreignKeyName: "escrow_pledges_voter_id_fkey";
            columns: ["voter_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "escrow_pledges_election_id_fkey";
            columns: ["election_id"];
            isOneToOne: false;
            referencedRelation: "elections";
            referencedColumns: ["id"];
          },
        ];
      };
      tier2_verification_requests: {
        Row: Tier2VerificationRequest;
        Insert: Partial<Tier2VerificationRequest> &
          Pick<Tier2VerificationRequest, "user_id" | "ocd_id" | "document_type">;
        Update: Partial<Tier2VerificationRequest>;
        Relationships: [
          {
            foreignKeyName: "tier2_verification_requests_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      election_cycles: {
        Row: ElectionCycle;
        Insert: Partial<ElectionCycle> &
          Pick<
            ElectionCycle,
            "source" | "external_id" | "name" | "election_day" | "ocd_id" | "level"
          >;
        Update: Partial<ElectionCycle>;
        Relationships: [
          {
            foreignKeyName: "election_cycles_election_id_fkey";
            columns: ["election_id"];
            isOneToOne: false;
            referencedRelation: "elections";
            referencedColumns: ["id"];
          },
        ];
      };
      tier3_verifications: {
        Row: Tier3Verification;
        Insert: Partial<Tier3Verification> & Pick<Tier3Verification, "user_id">;
        Update: Partial<Tier3Verification>;
        Relationships: [
          {
            foreignKeyName: "tier3_verifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tier3_verifications_claimed_candidate_id_fkey";
            columns: ["claimed_candidate_id"];
            isOneToOne: false;
            referencedRelation: "candidates";
            referencedColumns: ["id"];
          },
        ];
      };
      community_reports: {
        Row: CommunityReport;
        Insert: Partial<CommunityReport> &
          Pick<CommunityReport, "reporter_id" | "target_kind" | "debate_id" | "reason">;
        Update: Partial<CommunityReport>;
        Relationships: [
          {
            foreignKeyName: "community_reports_reporter_id_fkey";
            columns: ["reporter_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "community_reports_debate_id_fkey";
            columns: ["debate_id"];
            isOneToOne: false;
            referencedRelation: "debates";
            referencedColumns: ["id"];
          },
        ];
      };
      arbitration_cases: {
        Row: ArbitrationCase;
        Insert: Partial<ArbitrationCase> &
          Pick<ArbitrationCase, "debate_id" | "kind">;
        Update: Partial<ArbitrationCase>;
        Relationships: [
          {
            foreignKeyName: "arbitration_cases_debate_id_fkey";
            columns: ["debate_id"];
            isOneToOne: false;
            referencedRelation: "debates";
            referencedColumns: ["id"];
          },
        ];
      };
      notification_dispatches: {
        Row: NotificationDispatch;
        Insert: Partial<NotificationDispatch> &
          Pick<NotificationDispatch, "kind" | "recipient_id">;
        Update: Partial<NotificationDispatch>;
        Relationships: [
          {
            foreignKeyName: "notification_dispatches_recipient_id_fkey";
            columns: ["recipient_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      user_notifications: {
        Row: UserNotification;
        Insert: Partial<UserNotification> &
          Pick<UserNotification, "user_id" | "type" | "message">;
        Update: Partial<UserNotification>;
        Relationships: [
          {
            foreignKeyName: "user_notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: ArenaNotification;
        Insert: Partial<ArenaNotification> &
          Pick<ArenaNotification, "user_id" | "type" | "debate_id">;
        Update: Partial<ArenaNotification>;
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_debate_id_fkey";
            columns: ["debate_id"];
            isOneToOne: false;
            referencedRelation: "arena_debates";
            referencedColumns: ["id"];
          },
        ];
      };
      candidate_platforms: {
        Row: CandidatePlatform;
        Insert: Partial<CandidatePlatform> &
          Pick<CandidatePlatform, "user_id" | "primary_id" | "manifesto" | "key_policies">;
        Update: Partial<CandidatePlatform>;
        Relationships: [
          {
            foreignKeyName: "candidate_platforms_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "candidate_platforms_primary_id_fkey";
            columns: ["primary_id"];
            isOneToOne: false;
            referencedRelation: "primaries";
            referencedColumns: ["id"];
          },
        ];
      };
      volunteer_signups: {
        Row: VolunteerSignup;
        Insert: Partial<VolunteerSignup> &
          Pick<VolunteerSignup, "campaign_user_id" | "volunteer_user_id" | "primary_id">;
        Update: Partial<VolunteerSignup>;
        Relationships: [
          {
            foreignKeyName: "volunteer_signups_campaign_user_id_fkey";
            columns: ["campaign_user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "volunteer_signups_volunteer_user_id_fkey";
            columns: ["volunteer_user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "volunteer_signups_primary_id_fkey";
            columns: ["primary_id"];
            isOneToOne: false;
            referencedRelation: "primaries";
            referencedColumns: ["id"];
          },
        ];
      };
      election_questions: {
        Row: ElectionQuestion;
        Insert: Partial<ElectionQuestion> &
          Pick<
            ElectionQuestion,
            "election_id" | "prompt" | "jurisdictional_level" | "primary_axis"
          >;
        Update: Partial<ElectionQuestion>;
        Relationships: [
          {
            foreignKeyName: "election_questions_election_id_fkey";
            columns: ["election_id"];
            isOneToOne: false;
            referencedRelation: "elections";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "election_questions_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      user_stances: {
        Row: UserStance;
        Insert: Partial<UserStance> &
          Pick<
            UserStance,
            | "user_id"
            | "question_id"
            | "election_id"
            | "position_score"
            | "position_label"
            | "primary_axis"
          >;
        Update: Partial<UserStance>;
        Relationships: [
          {
            foreignKeyName: "user_stances_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_stances_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "election_questions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_stances_election_id_fkey";
            columns: ["election_id"];
            isOneToOne: false;
            referencedRelation: "elections";
            referencedColumns: ["id"];
          },
        ];
      };
      civic_posts: {
        Row: CivicPost;
        Insert: Partial<CivicPost> &
          Pick<CivicPost, "author_id" | "district_id" | "claim" | "stance" | "argument">;
        Update: Partial<CivicPost>;
        Relationships: [
          {
            foreignKeyName: "civic_posts_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      electability_scores: {
        Row: ElectabilityScore;
        Insert: Partial<Omit<ElectabilityScore, "electability_multiplier">> &
          Pick<ElectabilityScore, "user_id" | "district_id">;
        Update: Partial<
          Omit<ElectabilityScore, "electability_multiplier" | "id" | "user_id" | "district_id">
        >;
        Relationships: [
          {
            foreignKeyName: "electability_scores_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "electability_scores_district_id_fkey";
            columns: ["district_id"];
            isOneToOne: false;
            referencedRelation: "districts";
            referencedColumns: ["id"];
          },
        ];
      };
      election_requirements: {
        Row: ElectionRequirement;
        Insert: Partial<ElectionRequirement> &
          Pick<
            ElectionRequirement,
            "election_id" | "state" | "office" | "residency_deadline" | "filing_deadline"
          >;
        Update: Partial<ElectionRequirement>;
        Relationships: [
          {
            foreignKeyName: "election_requirements_election_id_fkey";
            columns: ["election_id"];
            isOneToOne: true;
            referencedRelation: "districts";
            referencedColumns: ["id"];
          },
        ];
      };
      coalitions: {
        Row: Coalition;
        Insert: Partial<Coalition> &
          Pick<Coalition, "name" | "charter_statement" | "founder_id">;
        Update: Partial<Coalition>;
        Relationships: [
          {
            foreignKeyName: "coalitions_founder_id_fkey";
            columns: ["founder_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      coalition_members: {
        Row: CoalitionMember;
        Insert: Partial<CoalitionMember> &
          Pick<CoalitionMember, "coalition_id" | "candidate_id">;
        Update: Partial<CoalitionMember>;
        Relationships: [
          {
            foreignKeyName: "coalition_members_coalition_id_fkey";
            columns: ["coalition_id"];
            isOneToOne: false;
            referencedRelation: "coalitions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "coalition_members_candidate_id_fkey";
            columns: ["candidate_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      coalition_endorsements: {
        Row: CoalitionEndorsement;
        Insert: Partial<CoalitionEndorsement> &
          Pick<CoalitionEndorsement, "endorser_id" | "endorsed_id">;
        Update: Partial<CoalitionEndorsement>;
        Relationships: [
          {
            foreignKeyName: "coalition_endorsements_endorser_id_fkey";
            columns: ["endorser_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "coalition_endorsements_endorsed_id_fkey";
            columns: ["endorsed_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      primaries: {
        Row: Primary;
        Insert: Partial<Primary> &
          Pick<
            Primary,
            | "party"
            | "office_name"
            | "state"
            | "ocd_id"
            | "baseline_x"
            | "baseline_y"
            | "slug"
            | "general_slug"
            | "cycle_year"
            | "primary_date"
          >;
        Update: Partial<Primary>;
        Relationships: [];
      };
      primary_standings: {
        Row: PrimaryStanding;
        Insert: Partial<PrimaryStanding> & Pick<PrimaryStanding, "user_id" | "primary_id">;
        Update: Partial<PrimaryStanding>;
        Relationships: [
          {
            foreignKeyName: "primary_standings_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "primary_standings_primary_id_fkey";
            columns: ["primary_id"];
            isOneToOne: false;
            referencedRelation: "primaries";
            referencedColumns: ["id"];
          },
        ];
      };
      primary_pledges: {
        Row: PrimaryPledge;
        Insert: Partial<PrimaryPledge> &
          Pick<PrimaryPledge, "primary_id" | "donor_id" | "amount_cents">;
        Update: Partial<PrimaryPledge>;
        Relationships: [
          {
            foreignKeyName: "primary_pledges_primary_id_fkey";
            columns: ["primary_id"];
            isOneToOne: false;
            referencedRelation: "primaries";
            referencedColumns: ["id"];
          },
        ];
      };
      civic_debate_evaluations: {
        Row: CivicDebateEvaluation;
        Insert: Partial<CivicDebateEvaluation> &
          Pick<
            CivicDebateEvaluation,
            | "debate_id"
            | "candidate_id"
            | "policy_specificity"
            | "prompt_directness"
            | "evidence_civic_tone"
            | "total_score"
          >;
        Update: Partial<CivicDebateEvaluation>;
        Relationships: [];
      };
      debate_prompts: {
        Row: DebatePrompt;
        Insert: Partial<DebatePrompt> &
          Pick<
            DebatePrompt,
            "primary_id" | "prompt_text" | "stance_text" | "ideology_x" | "ideology_y"
          >;
        Update: Partial<DebatePrompt>;
        Relationships: [
          {
            foreignKeyName: "debate_prompts_primary_id_fkey";
            columns: ["primary_id"];
            isOneToOne: false;
            referencedRelation: "primaries";
            referencedColumns: ["id"];
          },
        ];
      };
      community_prompts: {
        Row: CommunityPromptRow;
        Insert: Partial<CommunityPromptRow> &
          Pick<CommunityPromptRow, "primary_id" | "title" | "content">;
        Update: Partial<CommunityPromptRow>;
        Relationships: [
          {
            foreignKeyName: "community_prompts_primary_id_fkey";
            columns: ["primary_id"];
            isOneToOne: false;
            referencedRelation: "primaries";
            referencedColumns: ["id"];
          },
        ];
      };
      primary_questions: {
        Row: PrimaryQuestion;
        Insert: Partial<PrimaryQuestion> & Pick<PrimaryQuestion, "primary_id" | "prompt" | "kind">;
        Update: Partial<PrimaryQuestion>;
        Relationships: [
          {
            foreignKeyName: "primary_questions_primary_id_fkey";
            columns: ["primary_id"];
            isOneToOne: false;
            referencedRelation: "primaries";
            referencedColumns: ["id"];
          },
        ];
      };
      prompt_upvotes: {
        Row: PromptUpvote;
        Insert: Partial<PromptUpvote> & Pick<PromptUpvote, "prompt_id" | "voter_id">;
        Update: Partial<PromptUpvote>;
        Relationships: [
          {
            foreignKeyName: "prompt_upvotes_prompt_id_fkey";
            columns: ["prompt_id"];
            isOneToOne: false;
            referencedRelation: "community_prompts";
            referencedColumns: ["id"];
          },
        ];
      };
      constituent_questions: {
        Row: ConstituentQuestion;
        Insert: Partial<ConstituentQuestion> &
          Pick<ConstituentQuestion, "debate_id" | "voter_id" | "content">;
        Update: Partial<ConstituentQuestion>;
        Relationships: [
          {
            foreignKeyName: "constituent_questions_debate_id_fkey";
            columns: ["debate_id"];
            isOneToOne: false;
            referencedRelation: "arena_debates";
            referencedColumns: ["id"];
          },
        ];
      };
      constituent_question_votes: {
        Row: ConstituentQuestionVote;
        Insert: Partial<ConstituentQuestionVote> &
          Pick<ConstituentQuestionVote, "question_id" | "voter_id">;
        Update: Partial<ConstituentQuestionVote>;
        Relationships: [
          {
            foreignKeyName: "constituent_question_votes_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "constituent_questions";
            referencedColumns: ["id"];
          },
        ];
      };
      candidate_answers: {
        Row: CandidateAnswer;
        Insert: Partial<CandidateAnswer> &
          Pick<CandidateAnswer, "question_id" | "candidate_id" | "content">;
        Update: Partial<CandidateAnswer>;
        Relationships: [
          {
            foreignKeyName: "candidate_answers_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "constituent_questions";
            referencedColumns: ["id"];
          },
        ];
      };
      arena_debates: {
        Row: ArenaDebate;
        Insert: Partial<ArenaDebate> &
          Pick<ArenaDebate, "primary_id" | "prompt_id" | "candidate_a_id" | "stance_a">;
        Update: Partial<ArenaDebate>;
        Relationships: [
          {
            foreignKeyName: "arena_debates_primary_id_fkey";
            columns: ["primary_id"];
            isOneToOne: false;
            referencedRelation: "primaries";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "arena_debates_prompt_id_fkey";
            columns: ["prompt_id"];
            isOneToOne: false;
            referencedRelation: "debate_prompts";
            referencedColumns: ["id"];
          },
        ];
      };
      debate_comments: {
        Row: DebateComment;
        Insert: Partial<DebateComment> & Pick<DebateComment, "debate_id" | "author_id" | "body">;
        Update: Partial<DebateComment>;
        Relationships: [
          {
            foreignKeyName: "debate_comments_debate_id_fkey";
            columns: ["debate_id"];
            isOneToOne: false;
            referencedRelation: "arena_debates";
            referencedColumns: ["id"];
          },
        ];
      };
      debate_likes: {
        Row: DebateLike;
        Insert: Partial<DebateLike> &
          Pick<DebateLike, "debate_id" | "user_id" | "supported_id">;
        Update: Partial<DebateLike>;
        Relationships: [
          {
            foreignKeyName: "debate_likes_debate_id_fkey";
            columns: ["debate_id"];
            isOneToOne: false;
            referencedRelation: "arena_debates";
            referencedColumns: ["id"];
          },
        ];
      };
      soapbox_posts: {
        Row: SoapboxPost;
        Insert: Partial<SoapboxPost> & Pick<SoapboxPost, "author_id" | "content">;
        Update: Partial<SoapboxPost>;
        Relationships: [
          {
            foreignKeyName: "soapbox_posts_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      soapbox_votes: {
        Row: SoapboxVote;
        Insert: Partial<SoapboxVote> & Pick<SoapboxVote, "post_id" | "voter_id" | "direction">;
        Update: Partial<SoapboxVote>;
        Relationships: [
          {
            foreignKeyName: "soapbox_votes_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "soapbox_posts";
            referencedColumns: ["id"];
          },
        ];
      };
      arena_debate_primaries: {
        Row: ArenaDebatePrimary;
        Insert: Partial<ArenaDebatePrimary> & Pick<ArenaDebatePrimary, "debate_id" | "primary_id">;
        Update: Partial<ArenaDebatePrimary>;
        Relationships: [
          {
            foreignKeyName: "arena_debate_primaries_debate_id_fkey";
            columns: ["debate_id"];
            isOneToOne: false;
            referencedRelation: "arena_debates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "arena_debate_primaries_primary_id_fkey";
            columns: ["primary_id"];
            isOneToOne: false;
            referencedRelation: "primaries";
            referencedColumns: ["id"];
          },
        ];
      };
      entities: {
        Row: EntityRow;
        Insert: Partial<EntityRow> & Pick<EntityRow, "slug" | "name" | "kind">;
        Update: Partial<EntityRow>;
        Relationships: [];
      };
      institutional_pledges: {
        Row: InstitutionalPledge;
        Insert: Partial<InstitutionalPledge> &
          Pick<InstitutionalPledge, "entity_id" | "candidate_id" | "amount">;
        Update: Partial<InstitutionalPledge>;
        Relationships: [];
      };
      entity_endorsements: {
        Row: EntityEndorsement;
        Insert: Partial<EntityEndorsement> &
          Pick<EntityEndorsement, "entity_id" | "candidate_id" | "statement">;
        Update: Partial<EntityEndorsement>;
        Relationships: [];
      };
      platform_pledges: {
        Row: PlatformPledge;
        Insert: Partial<PlatformPledge> &
          Pick<PlatformPledge, "donor_id" | "candidate_id" | "amount" | "source">;
        Update: Partial<PlatformPledge>;
        Relationships: [];
      };
      civic_credits: {
        Row: CivicCredit;
        Insert: Partial<CivicCredit> & Pick<CivicCredit, "user_id" | "balance">;
        Update: Partial<CivicCredit>;
        Relationships: [];
      };
      gauntlet_stances: {
        Row: GauntletStance;
        Insert: Partial<GauntletStance> &
          Pick<GauntletStance, "user_id" | "primary_id" | "prompt_id" | "content">;
        Update: Partial<GauntletStance>;
        Relationships: [];
      };
      flagged_content: {
        Row: FlaggedContent;
        Insert: Partial<FlaggedContent> &
          Pick<FlaggedContent, "reporter_id" | "offender_id" | "reason">;
        Update: Partial<FlaggedContent>;
        Relationships: [
          {
            foreignKeyName: "flagged_content_debate_id_fkey";
            columns: ["debate_id"];
            isOneToOne: false;
            referencedRelation: "arena_debates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "flagged_content_prompt_id_fkey";
            columns: ["prompt_id"];
            isOneToOne: false;
            referencedRelation: "community_prompts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "flagged_content_offender_id_fkey";
            columns: ["offender_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "flagged_content_reporter_id_fkey";
            columns: ["reporter_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      candidate_stats: {
        Row: CandidateStatsRow;
        Insert: Partial<CandidateStatsRow>;
        Update: Partial<CandidateStatsRow>;
        Relationships: [];
      };
    };
    Functions: {
      calculate_debate_winner: {
        Args: { debate_uuid: string };
        Returns: string | null;
      };
      calculate_electability: {
        Args: { p_user_id: string; p_district_id: string };
        Returns: number | string;
      };
      calibrate_district_alignment: {
        Args: { p_user_id: string; p_district_id: string };
        Returns: { target_election_id: string; new_streak: number }[];
      };
      complete_expired_debates: {
        Args: Record<PropertyKey, never>;
        Returns: { debate_id: string; winner_id: string | null }[];
      };
      apply_debate_elo: {
        Args: { debate_uuid: string; p_k?: number };
        Returns: undefined;
      };
      lock_arbitration_elo: {
        Args: { p_debate_id: string; p_candidate_id: string };
        Returns: { elo_rating: number; locked: boolean }[];
      };
      normalize_zip: {
        Args: { value: string };
        Returns: string | null;
      };
      get_matched_feed: {
        Args: {
          viewer_embedding: string;
          target_district: string;
          match_count: number;
        };
        Returns: MatchedFeedPost[];
      };
      find_primary_opponents: {
        Args: {
          p_user_id: string;
          match_count?: number;
        };
        Returns: PrimaryOpponentRow[];
      };
      find_ideological_matches: {
        Args: {
          p_user_id: string;
          match_count?: number;
        };
        Returns: {
          id: string;
          username: string;
          elo_rating: number;
          vector_data: string | number[] | null;
          cosine_distance: number;
          similarity: number;
        }[];
      };
      match_districts: {
        Args: {
          query_embedding: string;
          match_threshold: number;
          match_count: number;
        };
        Returns: MatchedDistrictRow[];
      };
      calculate_user_compatibility: {
        Args: { user_a: string; user_b: string };
        Returns: number | null;
      };
      update_ideology_vector_ema: {
        Args: {
          p_user_id: string;
          p_stance_vector: string;
          p_alpha?: number;
        };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
