# WHERE 2 RUN — NON-NEGOTIABLE PRODUCT RULES

## 1. Core Identity
- **Primary User = Prospective Candidate:** Everyday citizens exploring a run for office. The ideological matching engine exists strictly to help **prospective candidates** find **WHERE** their ideology has a viable shot to run and win.
- **Secondary User = Engaged Voters / Donors:** Non-candidates who build political influence by upvoting Constituent Agenda debate prompts, inspecting public candidate profiles, and making conditional pledges.
- **NEVER flip the direction:** Never build or frame the primary matching engine or calibration quiz as a voter guide matching voters to candidates.

## 2. Candidate Flow & Matching
1. **Map Ideology First (Zero-Friction):** Users complete the 4-way calibration quiz anonymously *before* seeing matched primaries.
   - **X-Axis (Economic):** Free-Market / Deregulation ↔ Public Investment / Redistribution.
   - **Y-Axis (Social & Governance):** Traditional / Institutional ↔ Progressive / Reformist.
2. **Party-Agnostic Matching:** Never force a candidate to pick a party upfront. Plot their `(x, y)` dot against **both** major-party primary centroids per district.
   - Scope: Default to **Eligible Districts** (by residency rules), with a **National Best Fit** toggle.
   - Ranking: **~60% Ideological Fit** (2D Euclidean distance to district-party centroid) + **~40% Electoral Viability** (primary turnout threshold & general-election competitiveness).
   - **Challenger-Friendly:** Do NOT penalize incumbents in ranking. Use `Open Seat`, `Uncontested Last Cycle`, and `Incumbent Drift` as visual badges only.
3. **3-Stage Tournament Funnel (Dwindling Races):**
   - **Stage 1 (Open Scouting):** Candidates can enter multiple primaries early on to test fit and build momentum.
   - **Stage 2 (Qualification Cuts):** Mid-cycle milestones enforce minimum Arena Rank (AR) and debate activity; inactive or below-cut candidates are relegated out of those races.
   - **Stage 3 (Filing Lock):** 60–90 days before filing, candidates must lock into a single primary to remain eligible for Conditional Filing Escrow.

## 3. Debates, Arena Rank, Funding & Profiles
- **Radical Transparency:** Everything a candidate does (4-way plot, debate stances, Arena Rank, Soapbox) is public on their profile so voters/donors can evaluate them.
- **Debate Scoring:** Debates refine the candidate's ideological coordinates and create a public stance record. Winning is scored via AI rubric on adherence to that primary's external ideological plot—**NEVER** by in-app voter upvotes.
- **Arena Rank (AR):** Moves strictly via FIFA/Elo-style debate performance weighted by opponent rank. Money/upvotes never move AR.
- **Soapbox & Funding:** Soapbox is decoupled from debate scoring. Funding is strictly **conditional filing escrow** (released upon official ballot filing). Any future ad-earned tokens must remain strictly **non-monetary / in-app only** (never converted to campaign cash).
- **Identity Verification:** Required only when entering a debate, publishing a Soapbox, or pledging money.

## 4. Data Integrity (Hard Rules)
- **External Benchmarks Only:** District-party centroids `(ideology_x, ideology_y)` MUST come from unbiased external research datasets (CES, Subnational MRP, Stanford DIME `CFscores`) and certified historical election returns.
- **NEVER use in-app user data** (signups, quiz answers, upvotes) to calculate or shift a district's ideological baseline or grade debates.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
