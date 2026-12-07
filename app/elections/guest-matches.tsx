import Link from "next/link";

const MATCHES = [
  {
    rank: 1,
    title: "U.S. House · TX-10 Democratic Primary",
    match: 92,
    tier: "Tier 1 Contender · 1,340 AR entry line",
    feeCap: "$3,125 statutory filing fee cap",
    detail: "Interactive deep-dive arena with live Agenda Queue, Voter Q&A, and the Lena Ortiz rebuttal demo.",
    href: "/elections/tx-10-dem",
    featured: true,
  },
  {
    rank: 2,
    title: "Texas State House · District 49 Democratic Primary",
    match: 84,
    tier: "Tier 2 Challenger · 1,180 AR",
    feeCap: "$750 statutory filing fee cap",
    detail: "Austin-to-Travis County overlap lane with its own stance queue and a lighter filing ceiling.",
    href: "/elections/TX?tier=state",
    featured: false,
  },
  {
    rank: 3,
    title: "Austin City Council · District 9 Nonpartisan Race",
    match: 79,
    tier: "Tier 3 Prospect · 1,000 AR",
    feeCap: "$500 statutory filing fee cap",
    detail: "City-scale Austin lane for local housing, transit, and school-bond trade-offs.",
    href: "/campaign-hub",
    featured: false,
  },
] as const;

export function guestMatchedFeed() {
  return { calibrated: true, notice: null, races: [], guest: true as const };
}

export function GuestMatches() {
  return (
    <ol className="mt-8 grid gap-4">
      {MATCHES.map((race) => (
        <li key={race.rank}>
          <Link
            href={race.href}
            className={`block rounded-2xl border bg-white px-5 py-5 hover:border-amber-400 ${
              race.featured ? "border-amber-500/60 shadow-sm" : "border-amber-200/70"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-lg font-semibold text-stone-900">
                  {race.rank}. {race.title}
                </p>
                {race.featured ? (
                  <p className="mt-2 inline-flex rounded-full border border-amber-500/50 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-amber-900">
                    Live Deep-Dive Arena
                  </p>
                ) : null}
              </div>
              <p className="rounded-full bg-amber-500/15 px-3 py-1 text-sm font-semibold tabular-nums text-amber-900">
                {race.match}% Match
              </p>
            </div>
            <p className="mt-3 text-sm font-medium text-stone-900">{race.tier}</p>
            <p className="mt-1 text-sm text-stone-600">{race.feeCap}</p>
            <p className="mt-3 text-sm leading-6 text-stone-600">{race.detail}</p>
          </Link>
        </li>
      ))}
    </ol>
  );
}
