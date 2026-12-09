"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS } from "@/components/nav-links";
import { cn } from "@/lib/utils";

export function MobilePrimaryNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary destinations"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-amber-500/40 bg-stone-50/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {NAV_LINKS.map((item) => {
          const active = item.match(pathname);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-0.5 px-0.5 text-center text-[9px] font-semibold uppercase tracking-wider sm:text-[10px]",
                  active ? "text-amber-900" : "text-stone-600",
                )}
              >
                <span
                  className={cn(
                    "h-1 w-5 rounded-full",
                    active ? "bg-amber-600" : "bg-transparent",
                  )}
                  aria-hidden
                />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
