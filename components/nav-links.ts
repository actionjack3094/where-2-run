export const NAV_LINKS = [
  {
    href: "/primaries",
    label: "Primaries",
    match: (path: string) =>
      path.startsWith("/primaries") ||
      path.startsWith("/scout") ||
      path.startsWith("/onboarding") ||
      path.startsWith("/elections/matched"),
  },
  {
    href: "/townhall",
    label: "Town Hall",
    match: (path: string) => path.startsWith("/townhall") || path.startsWith("/feed"),
  },
  {
    href: "/soapbox",
    label: "Soapbox",
    match: (path: string) =>
      path.startsWith("/soapbox") || path.startsWith("/candidate/soapbox") || path.startsWith("/ballot"),
  },
  {
    href: "/debates",
    label: "Debates",
    match: (path: string) => path.startsWith("/debates") || path.startsWith("/discover"),
  },
  {
    href: "/war-chest",
    label: "War Chest",
    match: (path: string) =>
      path.startsWith("/war-chest") ||
      path.startsWith("/campaign") ||
      path.startsWith("/campaign-hub") ||
      path.startsWith("/claim"),
  },
] as const;

export const NAV_FOCUS =
  "rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 focus-visible:ring-offset-2";
