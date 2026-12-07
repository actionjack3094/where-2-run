import { normalizeOcdId } from "@/lib/civic-fencing";
import { normalizeZip } from "@/lib/electability";

const CIVIC_ENDPOINT = "https://www.googleapis.com/civicinfo/v2/divisionsByAddress";

export const TX_STATE_OCD = "ocd-division/country:us/state:tx";
export const TX10_OCD = "ocd-division/country:us/state:tx/cd:10";
export const TX37_OCD = "ocd-division/country:us/state:tx/cd:37";
export const TX_HD49_OCD = "ocd-division/country:us/state:tx/sldl:49";
export const AUSTIN_COUNCIL_D9_OCD =
  "ocd-division/country:us/state:tx/place:austin/council_district:9";

/** Austin-area ZIPs used by the deterministic fallback (seeded primary overlap). */
export const AUSTIN_DEMO_ZIPS = new Set([
  "78701",
  "78702",
  "78703",
  "78704",
  "78705",
  "78712",
  "78721",
  "78722",
  "78723",
  "78731",
  "78741",
  "78745",
  "78746",
  "78751",
  "78752",
  "78756",
  "78757",
  "78758",
  "78759",
  "78602",
  "78613",
  "78617",
  "78641",
  "78652",
  "78653",
  "78660",
  "78664",
  "78665",
  "78681",
]);

export type ResolvedDistricts = {
  address: string;
  ocdIds: string[];
  districtCode: string | null;
  source: "google_civic" | "austin_fallback";
  zip: string | null;
};

function civicApiKey() {
  return process.env.GOOGLE_CIVIC_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim() || "";
}

function uniqOcd(ids: string[]) {
  return [...new Set(ids.map((id) => normalizeOcdId(id)).filter(Boolean))];
}

function extractZip(text: string) {
  const match = text.match(/\b(\d{5})(?:-\d{4})?\b/);
  return match ? normalizeZip(match[1]) : "";
}

function looksAustin(text: string) {
  const lower = text.toLowerCase();
  return (
    lower.includes("austin") ||
    lower.includes("travis") ||
    AUSTIN_DEMO_ZIPS.has(extractZip(text)) ||
    /\btx\b|\btexas\b/.test(lower)
  );
}

/**
 * Deterministic Austin/Texas resolver mapped to seeded `primaries.ocd_id` values
 * so address lookup works with zero API keys.
 */
export function austinTexasFallback(addressOrZip: string): ResolvedDistricts {
  const trimmed = addressOrZip.trim().replace(/\s+/g, " ");
  const zip = extractZip(trimmed);
  const austinZip = zip && AUSTIN_DEMO_ZIPS.has(zip);
  const austinish = austinZip || looksAustin(trimmed) || !trimmed;

  // Demo overlap ballot: U.S. Senate (state), TX-10 House, HD-49, Austin Council D9.
  // Central Austin ZIPs also attach TX-37 so real CD geography stays represented.
  const ocdIds = uniqOcd(
    austinish
      ? [
          TX_STATE_OCD,
          TX10_OCD,
          TX_HD49_OCD,
          AUSTIN_COUNCIL_D9_OCD,
          zip && zip !== "78602" && zip.startsWith("787") ? TX37_OCD : null,
        ].filter(Boolean) as string[]
      : zip.startsWith("78")
        ? [TX_STATE_OCD, TX10_OCD]
        : [TX_STATE_OCD],
  );

  const districtCode =
    ocdIds.find((id) => id.includes("/cd:"))?.split("/cd:")[1] ??
    (austinish ? "10" : null);

  return {
    address: trimmed || (zip ? `Austin, TX ${zip}` : "Austin, TX"),
    ocdIds,
    districtCode,
    source: "austin_fallback",
    zip: zip || null,
  };
}

async function divisionsFromGoogleCivic(address: string): Promise<string[]> {
  const apiKey = civicApiKey();
  if (!apiKey) return [];

  const url = new URL(CIVIC_ENDPOINT);
  url.searchParams.set("address", address);
  url.searchParams.set("key", apiKey);

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return [];
  }

  const payload = (await response.json().catch(() => null)) as {
    divisions?: Record<string, unknown>;
  } | null;
  if (!response.ok || !payload?.divisions) return [];
  return uniqOcd(Object.keys(payload.divisions));
}

/**
 * Resolve a street address or ZIP/city into OCD-IDs.
 * Prefers Google Civic when configured; always falls back to Austin/Texas seed OCDs.
 */
export async function resolveDistrictsFromAddress(addressOrZip: string): Promise<ResolvedDistricts> {
  const trimmed = addressOrZip.trim().replace(/\s+/g, " ");
  if (trimmed.length < 3) {
    throw new Error("Enter a street address, city, or ZIP code.");
  }
  if (trimmed.length > 200) {
    throw new Error("Address must be 200 characters or fewer.");
  }

  const fallback = austinTexasFallback(trimmed);
  const fromGoogle = await divisionsFromGoogleCivic(trimmed);
  if (fromGoogle.length === 0) return fallback;

  // Merge Google divisions with Austin seed OCDs when the query is in Travis/Austin
  // so overlapping seeded primaries still match on demo.
  const ocdIds = uniqOcd(
    looksAustin(trimmed) || fallback.source === "austin_fallback"
      ? [...fromGoogle, ...fallback.ocdIds]
      : fromGoogle,
  );
  const districtCode =
    ocdIds.find((id) => /\/cd:\d+/.test(id))?.split("/cd:")[1] ?? fallback.districtCode;

  return {
    address: trimmed,
    ocdIds,
    districtCode,
    source: "google_civic",
    zip: extractZip(trimmed) || fallback.zip,
  };
}
