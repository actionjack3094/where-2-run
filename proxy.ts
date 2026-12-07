import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

/** Refresh the Supabase session and forward the pathname for onboarding gates. */
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
