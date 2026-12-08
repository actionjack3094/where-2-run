import Link from "next/link";
import { Suspense } from "react";
import { ResetDemoButton } from "@/components/demo/ResetDemoButton";

const links = [
  { href: "/ballot", label: "My Ballot" },
  { href: "/elections/tx-10-dem?tab=board", label: "Primary Hub" },
  { href: "/debates", label: "Debates" },
  { href: "/candidate/soapbox", label: "My Soapbox" },
  { href: "/dashboard", label: "Candidate HQ" },
  { href: "/campaign-hub", label: "Campaign Hub" },
  { href: "/verify", label: "Verification" },
  { href: "/about", label: "About Us" },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-amber-500/30 bg-stone-50">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/"
            className="font-display text-xs font-medium uppercase tracking-[0.2em] text-amber-800"
          >
            Where 2 Run
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-6 text-stone-600">
            Match a district, take the floor, and let Arena Rank — not ragebait — decide the room.
          </p>
        </div>
        <nav className="flex flex-wrap items-center gap-x-5 gap-y-3">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="min-h-11 inline-flex items-center text-[11px] font-medium uppercase tracking-widest text-stone-600 transition-colors hover:text-stone-900"
            >
              {link.label}
            </Link>
          ))}
          <Suspense fallback={null}>
            <ResetDemoButton className="min-h-11" />
          </Suspense>
        </nav>
      </div>
    </footer>
  );
}
