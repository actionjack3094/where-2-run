"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DEMO_MOBILE_NAV } from "@/lib/demo-tour";
import { cn } from "@/lib/utils";

export function MobileDemoNav({ enabled }: { enabled: boolean }) {
  const pathname = usePathname();
  if (!enabled) return null;

  return (
    <nav
      aria-label="Demo destinations"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-amber-500/40 bg-stone-50/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-4">
        {DEMO_MOBILE_NAV.map((item) => {
          const active = item.match(pathname);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-center text-[10px] font-semibold uppercase tracking-wider",
                  active ? "text-amber-900" : "text-stone-600",
                )}
              >
                <span
                  className={cn(
                    "h-1 w-6 rounded-full",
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
