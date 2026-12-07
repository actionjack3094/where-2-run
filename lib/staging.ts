import { isDevelopment } from "@/lib/ai/provider";

/** Staging beta tools (district verify without Stripe) for non-production / flagged envs. */
export function stagingVerifyEnabled() {
  if (process.env.NEXT_PUBLIC_ENABLE_STAGING_VERIFY === "true") return true;
  if (process.env.ENABLE_STAGING_VERIFY === "true") return true;
  if (
    process.env.VERCEL_ENV === "production" &&
    process.env.NEXT_PUBLIC_ENABLE_STAGING_VERIFY !== "true"
  ) {
    return false;
  }
  return (
    isDevelopment() ||
    process.env.VERCEL_ENV === "preview" ||
    process.env.NODE_ENV !== "production"
  );
}
