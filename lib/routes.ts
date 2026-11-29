// Public pages, in nav order.
export const ROUTES = [
  { href: "/", label: "Home" },
  { href: "/matches", label: "Matches" },
  { href: "/pre-gala", label: "Pre-gala" },
  { href: "/media", label: "Media" },
  { href: "/reps", label: "Batch reps" },
  { href: "/sponsors", label: "Sponsors" },
  { href: "/stalls", label: "Stalls" },
] as const;

// Section a path belongs to, e.g. /stalls/student -> /stalls (for the nav underline).
export const sectionFor = (path: string) =>
  path === "/" ? ROUTES[0] : ROUTES.find((r) => r.href !== "/" && (path === r.href || path.startsWith(`${r.href}/`)));

// Every public page uses the same page transition; organizer and sign-in pages navigate plainly.
export const animates = (path: string) => !path.startsWith("/admin") && !path.startsWith("/auth");
