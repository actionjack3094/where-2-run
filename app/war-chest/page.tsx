import { redirect } from "next/navigation";

/** War Chest nav tab — pools, escrow, and campaign unlocks. */
export default async function WarChestPage(props: {
  searchParams: Promise<{ primary?: string }>;
}) {
  const primary = (await props.searchParams).primary?.trim();
  redirect(primary ? `/campaign-hub?primary=${encodeURIComponent(primary)}` : "/campaign-hub");
}
