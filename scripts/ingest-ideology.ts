/**
 * Ingest external ideology benchmarks into `primaries`.
 *
 * - Streams Stanford DIME `dime_recipients_1979_2024.csv.gz` via zlib (no full unzip).
 * - Upserts research-anchored 4-way centroids for core comparison races.
 * - NEVER reads or aggregates in-app user activity.
 *
 *   npx tsx scripts/ingest-ideology.ts --dry-run
 *   npx tsx scripts/ingest-ideology.ts
 */

import { createReadStream, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createInterface } from "node:readline";
import { createGunzip } from "node:zlib";
import { config as loadDotenv } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { clampAxis } from "@/lib/platform/scoring";

const DIME_PATH = resolve(process.cwd(), "scripts/data/dime_recipients_1979_2024.csv.gz");
const DRIFT_THRESHOLD = 0.35;
const SOURCE_DIME = "dime_cfscore_1979_2024";
const SOURCE_SEED = "research_seed_ces_dime_2024";

type Party = "democrat" | "republican";

type SeedPrimary = {
  slug: string;
  generalSlug: string;
  party: Party | "nonpartisan";
  officeName: string;
  state: string;
  district: string | null;
  ocdId: string;
  level: "federal" | "state" | "local";
  ideologyX: number;
  ideologyY: number;
  viability: number;
  isOpenSeat: boolean;
  uncontestedLastCycle: boolean;
  dime?: { state: string; seat: string; district: string; party: "100" | "200" };
};

/** Research-anchored 4-way seeds for core comparison races (external CES/DIME-informed). */
const SEED_PRIMARIES: SeedPrimary[] = [
  {
    slug: "tx-10-dem",
    generalSlug: "tx-10",
    party: "democrat",
    officeName: "U.S. House",
    state: "TX",
    district: "10",
    ocdId: "ocd-division/country:us/state:tx/cd:10",
    level: "federal",
    ideologyX: -0.38,
    ideologyY: -0.22,
    viability: 58,
    isOpenSeat: false,
    uncontestedLastCycle: false,
    dime: { state: "TX", seat: "federal:house", district: "TX10", party: "100" },
  },
  {
    slug: "tx-10-rep",
    generalSlug: "tx-10",
    party: "republican",
    officeName: "U.S. House",
    state: "TX",
    district: "10",
    ocdId: "ocd-division/country:us/state:tx/cd:10",
    level: "federal",
    ideologyX: 0.52,
    ideologyY: 0.44,
    viability: 62,
    isOpenSeat: false,
    uncontestedLastCycle: false,
    dime: { state: "TX", seat: "federal:house", district: "TX10", party: "200" },
  },
  {
    slug: "ca-12-dem",
    generalSlug: "ca-12",
    party: "democrat",
    officeName: "U.S. House",
    state: "CA",
    district: "12",
    ocdId: "ocd-division/country:us/state:ca/cd:12",
    level: "federal",
    ideologyX: -0.74,
    ideologyY: -0.66,
    viability: 88,
    isOpenSeat: false,
    uncontestedLastCycle: true,
    dime: { state: "CA", seat: "federal:house", district: "CA12", party: "100" },
  },
  {
    slug: "ca-12-rep",
    generalSlug: "ca-12",
    party: "republican",
    officeName: "U.S. House",
    state: "CA",
    district: "12",
    ocdId: "ocd-division/country:us/state:ca/cd:12",
    level: "federal",
    ideologyX: 0.28,
    ideologyY: 0.18,
    viability: 22,
    isOpenSeat: false,
    uncontestedLastCycle: false,
    dime: { state: "CA", seat: "federal:house", district: "CA12", party: "200" },
  },
  {
    slug: "tx-senate-dem",
    generalSlug: "tx-senate",
    party: "democrat",
    officeName: "U.S. Senate",
    state: "TX",
    district: null,
    ocdId: "ocd-division/country:us/state:tx",
    level: "federal",
    ideologyX: -0.46,
    ideologyY: -0.28,
    viability: 41,
    isOpenSeat: false,
    uncontestedLastCycle: false,
    dime: { state: "TX", seat: "federal:senate", district: "TXS2", party: "100" },
  },
  {
    slug: "tx-senate-rep",
    generalSlug: "tx-senate",
    party: "republican",
    officeName: "U.S. Senate",
    state: "TX",
    district: null,
    ocdId: "ocd-division/country:us/state:tx",
    level: "federal",
    ideologyX: 0.68,
    ideologyY: 0.58,
    viability: 72,
    isOpenSeat: false,
    uncontestedLastCycle: false,
    dime: { state: "TX", seat: "federal:senate", district: "TXS2", party: "200" },
  },
  {
    slug: "tx-hd-49-dem",
    generalSlug: "tx-hd-49",
    party: "democrat",
    officeName: "State House",
    state: "TX",
    district: "49",
    ocdId: "ocd-division/country:us/state:tx/sldl:49",
    level: "state",
    ideologyX: -0.64,
    ideologyY: -0.52,
    viability: 84,
    isOpenSeat: false,
    uncontestedLastCycle: true,
    dime: { state: "TX", seat: "state:lower", district: "TX049", party: "100" },
  },
  {
    slug: "tx-hd-49-rep",
    generalSlug: "tx-hd-49",
    party: "republican",
    officeName: "State House",
    state: "TX",
    district: "49",
    ocdId: "ocd-division/country:us/state:tx/sldl:49",
    level: "state",
    ideologyX: 0.36,
    ideologyY: 0.32,
    viability: 28,
    isOpenSeat: false,
    uncontestedLastCycle: false,
    dime: { state: "TX", seat: "state:lower", district: "TX049", party: "200" },
  },
  {
    slug: "austin-council-d9",
    generalSlug: "austin-council-d9",
    party: "nonpartisan",
    officeName: "Austin City Council",
    state: "TX",
    district: "9",
    ocdId: "ocd-division/country:us/state:tx/place:austin/council_district:9",
    level: "local",
    ideologyX: -0.55,
    ideologyY: -0.48,
    viability: 76,
    isOpenSeat: true,
    uncontestedLastCycle: false,
  },
];

type DimeHit = {
  cfscore: number;
  cycle: number;
  ico: string;
  name: string;
};

function loadEnv() {
  for (const path of [".env.local", ".env"]) {
    if (existsSync(path)) loadDotenv({ path, override: false });
  }
}

function parseArgs(argv: string[]) {
  return {
    dryRun: argv.includes("--dry-run"),
    limit: Number(argv.find((arg) => arg.startsWith("--limit="))?.slice(8) ?? 0) || 0,
  };
}

/** Map DIME CFscore (~-2…+2) onto economic ideology_x [-1, 1]. */
export function cfscoreToIdeologyX(cfscore: number) {
  return clampAxis(cfscore / 2);
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]!;
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (ch === "," && !inQuotes) {
      out.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  out.push(current);
  return out;
}

function normalizeDistrict(value: string) {
  return value.replace(/\s+/g, "").toUpperCase();
}

async function streamDimeHits(path: string, limitRows = 0) {
  if (!existsSync(path)) {
    throw new Error(`Missing DIME archive at ${path}`);
  }

  const targets = SEED_PRIMARIES.filter((row) => row.dime).map((row) => ({
    slug: row.slug,
    ...row.dime!,
    centroidX: row.ideologyX,
  }));

  const best = new Map<string, DimeHit>();
  let header: string[] | null = null;
  let rows = 0;
  let matched = 0;

  const stream = createReadStream(path).pipe(createGunzip());
  const lines = createInterface({ input: stream, crlfDelay: Infinity });

  for await (const line of lines) {
    if (!header) {
      header = parseCsvLine(line).map((cell) => cell.replace(/^"|"$/g, ""));
      continue;
    }
    rows += 1;
    if (limitRows > 0 && rows > limitRows) break;

    const cells = parseCsvLine(line);
    const row: Record<string, string> = {};
    for (let i = 0; i < header.length; i += 1) row[header[i]!] = cells[i] ?? "";

    const seat = row.seat ?? "";
    if (!seat.startsWith("federal:") && !seat.startsWith("state:")) continue;

    const state = (row.state ?? "").toUpperCase();
    const district = normalizeDistrict(row.district ?? "");
    const party = row.party ?? "";
    const cfRaw = row["recipient.cfscore"] || row["recipient.cfscore.dyn"] || "";
    const cfscore = Number(cfRaw);
    if (!Number.isFinite(cfscore)) continue;
    const cycle = Number(row.cycle ?? 0);
    const ico = (row["ico.status"] ?? "").toUpperCase();

    for (const target of targets) {
      if (state !== target.state) continue;
      if (seat !== target.seat) continue;
      if (party !== target.party) continue;
      const want = normalizeDistrict(target.district);
      if (want && district && !district.includes(want.replace(/^TX0+/, "TX")) && district !== want) {
        // Allow TX10 vs TX010 style matches
        const compactWant = want.replace(/^([A-Z]{2})0+/, "$1");
        const compactHave = district.replace(/^([A-Z]{2})0+/, "$1");
        if (compactWant !== compactHave && !district.endsWith(want.slice(2)) && !want.endsWith(district.slice(2))) {
          continue;
        }
      }

      matched += 1;
      const preferIncumbent = ico === "I";
      const prev = best.get(target.slug);
      if (
        !prev ||
        (preferIncumbent && prev.ico !== "I") ||
        (preferIncumbent === (prev.ico === "I") && cycle >= prev.cycle)
      ) {
        best.set(target.slug, {
          cfscore,
          cycle,
          ico,
          name: row.name ?? "",
        });
      }
    }
  }

  return { rows, matched, best };
}

function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY for upsert.");
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function main() {
  loadEnv();
  const args = parseArgs(process.argv.slice(2));
  console.log(`[ingest-ideology] dryRun=${args.dryRun} archive=${DIME_PATH}`);

  const { rows, matched, best } = await streamDimeHits(DIME_PATH, args.limit);
  console.log(`[ingest-ideology] scanned ${rows.toLocaleString("en-US")} DIME rows · matched ${matched}`);

  const payloads = SEED_PRIMARIES.map((seed) => {
    const hit = best.get(seed.slug);
    const incumbentCf = hit ? hit.cfscore : null;
    const mappedX = hit ? cfscoreToIdeologyX(hit.cfscore) : null;
    const drift =
      hit != null && Math.abs(mappedX! - seed.ideologyX) >= DRIFT_THRESHOLD && hit.ico === "I";
    return {
      seed,
      hit,
      patch: {
        ideology_x: seed.ideologyX,
        ideology_y: seed.ideologyY,
        baseline_x: seed.ideologyX,
        baseline_y: seed.ideologyY,
        ideology_source: hit ? SOURCE_DIME : SOURCE_SEED,
        electoral_viability_score: seed.viability,
        incumbent_cfscore: incumbentCf,
        is_open_seat: seed.isOpenSeat || hit?.ico === "O",
        uncontested_last_cycle: seed.uncontestedLastCycle,
        incumbent_drift: drift,
      },
    };
  });

  for (const row of payloads) {
    const hitNote = row.hit
      ? `DIME ${row.hit.name} cfscore=${row.hit.cfscore} cycle=${row.hit.cycle} ico=${row.hit.ico || "—"} drift=${row.patch.incumbent_drift}`
      : "seed only (no DIME hit)";
    console.log(
      `  ${row.seed.slug}: (${row.patch.ideology_x}, ${row.patch.ideology_y}) viability=${row.patch.electoral_viability_score} · ${hitNote}`,
    );
  }

  if (args.dryRun) {
    console.log("[ingest-ideology] dry-run complete — no database writes.");
    return;
  }

  const admin = adminClient();
  const now = new Date().toISOString();
  for (const row of payloads) {
    const existing = await admin
      .from("primaries")
      .select("id")
      .eq("slug", row.seed.slug)
      .eq("cycle_year", 2026)
      .maybeSingle();
    if (existing.error) throw new Error(existing.error.message);

    if (existing.data?.id) {
      const updated = await admin
        .from("primaries")
        .update({ ...row.patch } as never)
        .eq("id", existing.data.id);
      if (updated.error) throw new Error(updated.error.message);
      continue;
    }

    const bySlug = await admin.from("primaries").select("id").eq("slug", row.seed.slug).limit(1).maybeSingle();
    if (bySlug.error) throw new Error(bySlug.error.message);
    if (bySlug.data?.id) {
      const updated = await admin
        .from("primaries")
        .update({ ...row.patch } as never)
        .eq("id", bySlug.data.id);
      if (updated.error) throw new Error(updated.error.message);
      continue;
    }

    const inserted = await admin.from("primaries").insert({
      party: row.seed.party,
      office_name: row.seed.officeName,
      state: row.seed.state,
      district: row.seed.district,
      ocd_id: row.seed.ocdId,
      slug: row.seed.slug,
      general_slug: row.seed.generalSlug,
      level: row.seed.level,
      cycle_year: 2026,
      primary_date: "2026-03-03",
      status: "active",
      ...row.patch,
      created_at: now,
    } as never);
    if (inserted.error) throw new Error(inserted.error.message);
  }

  console.log(`[ingest-ideology] upserted ${payloads.length} primaries.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
