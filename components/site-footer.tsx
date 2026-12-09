import Link from "next/link";
import { NAV_LINKS } from "@/components/nav-links";

const extras = [
  { href: "/dashboard", label: "Candidate HQ" },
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
            Scout a viable primary, build your ideological record, debate, and fund the run.
          </p>
        </div>
        <nav className="flex flex-wrap items-center gap-x-5 gap-y-3">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="min-h-11 inline-flex items-center text-[11px] font-medium uppercase tracking-widest text-stone-600 transition-colors hover:text-stone-900"
            >
              {link.label}
            </Link>
          ))}
          {extras.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="min-h-11 inline-flex items-center text-[11px] font-medium uppercase tracking-widest text-stone-600 transition-colors hover:text-stone-900"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
