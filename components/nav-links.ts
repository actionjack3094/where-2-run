export const NAV_LINKS = [
  {
    href: "/scout",
    label: "Scout",
    match: (path: string) => path.startsWith("/scout") || path.startsWith("/onboarding"),
  },
  {
    href: "/ballot",
    label: "My Ballot",
    match: (path: string) => path.startsWith("/ballot"),
  },
  {
    href: "/elections/tx-10-dem?tab=board",
    label: "Primary Hub",
    match: (path: string) =>
      path === "/" ||
      path.startsWith("/elections") ||
      path.startsWith("/primaries"),
  },
  {
    href: "/debates",
    label: "Debates",
    match: (path: string) => path.startsWith("/debates") || path.startsWith("/discover"),
  },
  {
    href: "/candidate/soapbox",
    label: "My Soapbox",
    match: (path: string) => path.startsWith("/candidate/soapbox") || path.startsWith("/soapbox"),
  },
] as const;

export const NAV_FOCUS =
  "rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 focus-visible:ring-offset-2";
