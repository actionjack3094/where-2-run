export type ElectionsTab = "matched" | "ballot" | "directory";

import type { GeneralOutlookTier } from "@/lib/platform/outlook";

export type MatchedPrimaryCard = {
  id: string;
  title: string;
  match: number;
  question: string;
  floorHref: string;
  campaignHref: string;
  outlookTier: GeneralOutlookTier | null;
  winRange: string | null;
  winOdds: number;
  poolTotalCents: number;
  primarySlug: string | null;
};

export type VoterBallotCandidate = {
  id: string;
  name: string;
  party: string;
  tierLabel: string;
  primaryId: string;
  pledged: number;
  canPledge: boolean;
};

export type VoterBallotRace = {
  id: string;
  title: string;
  question: string | null;
  qaHref: string | null;
  candidates: VoterBallotCandidate[];
};

export type VoterBallotPanel = {
  signedOut: boolean;
  needsZip: boolean;
  districtLabel: string | null;
  races: VoterBallotRace[];
  notice: string | null;
};

export function parseElectionsTab(value: string | undefined): ElectionsTab {
  if (value === "ballot" || value === "directory") return value;
  return "matched";
}
