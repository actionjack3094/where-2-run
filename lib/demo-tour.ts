import { stagingVerifyEnabled } from "@/lib/staging";

export const DEMO_AUSTIN_ZIP = "78731";
export const DEMO_AUSTIN_ADDRESS = "78731 Austin, TX";
export const DEMO_TX10_HUB = "/elections/tx-10-dem?tab=board&fund=pool";
export const DEMO_BALLOT_HREF = `/ballot?demo=1&zip=${DEMO_AUSTIN_ZIP}`;
export const DEMO_CLASH_HREF = "/debates?demo=clash";
export const DEMO_POOL_HREF = `${DEMO_TX10_HUB}&demo=pool`;

export const DEMO_TOUR_STEPS = [
  {
    id: "match",
    step: 1,
    label: "Match & Win Odds",
    href: DEMO_BALLOT_HREF,
    blurb: "Austin 78731 ballot with Match % and General Outlook on overlapping primaries.",
  },
  {
    id: "clash",
    step: 2,
    label: "Anti-Ragebait Debate Clash",
    href: DEMO_CLASH_HREF,
    blurb: "TX-10 clash with a sample rebuttal — tap Evaluate Clash to watch Arena Rank move.",
  },
  {
    id: "pool",
    step: 3,
    label: "60/25/15 Primary Pool",
    href: DEMO_POOL_HREF,
    blurb: "Filing escrow progress, top-3 payouts, and Request Funding / Share.",
  },
] as const;

export type DemoTourStepId = (typeof DEMO_TOUR_STEPS)[number]["id"];

/** Guest/demo chrome: staging verify flag, preview, or local non-production. */
export function demoTourEnabled() {
  if (process.env.NEXT_PUBLIC_ENABLE_DEMO_TOUR === "true") return true;
  return stagingVerifyEnabled();
}

export const DEMO_MOBILE_NAV = [
  { href: "/ballot", label: "My Ballot", match: (path: string) => path.startsWith("/ballot") },
  {
    href: "/elections/tx-10-dem?tab=board",
    label: "Primary Hub",
    match: (path: string) => path.startsWith("/elections/tx-10") || path.includes("tx-10-dem"),
  },
  {
    href: "/debates",
    label: "Debates",
    match: (path: string) => path.startsWith("/debates"),
  },
  {
    href: "/candidate/soapbox",
    label: "My Soapbox",
    match: (path: string) => path.startsWith("/candidate/soapbox") || path.startsWith("/soapbox"),
  },
] as const;
