import { redirect } from "next/navigation";

/** Legacy path — Primaries replaces Scout in the top nav. */
export default function ScoutRedirectPage() {
  redirect("/primaries");
}
