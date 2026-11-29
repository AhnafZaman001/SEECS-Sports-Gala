// Public pages in nav order, each with its page-transition style:
//   morph   - GSAP: an orange and ink curve sweeps up over the page, then lifts away
//   cover   - CSS: the old page slides off to the left as the new one slides in from the right
//   expand  - View Transitions: the clicked card or link grows into the new page's header
//   kinetic - GSAP: rows of huge rotating type cover the page, then slide out
export type TransitionStyle = "morph" | "cover" | "expand" | "kinetic" | "fade";

export const ROUTES = [
  { href: "/", label: "Home", transition: "morph" },
  { href: "/matches", label: "Matches", transition: "cover" },
  { href: "/pre-gala", label: "Pre-gala", transition: "cover" },
  { href: "/media", label: "Media", transition: "expand" },
  { href: "/reps", label: "Batch reps", transition: "kinetic" },
  { href: "/sponsors", label: "Sponsors", transition: "expand" },
  { href: "/stalls", label: "Stalls", transition: "morph" },
] as const satisfies readonly { href: string; label: string; transition: TransitionStyle }[];

const exact = (path: string) => ROUTES.find((r) => r.href === path);

// Section a path belongs to, e.g. /stalls/student -> /stalls (for the nav underline).
export const sectionFor = (path: string) =>
  path === "/" ? ROUTES[0] : ROUTES.find((r) => r.href !== "/" && (path === r.href || path.startsWith(`${r.href}/`)));

// Organizer and sign-in pages navigate plainly.
export const animates = (path: string) => !path.startsWith("/admin") && !path.startsWith("/auth");

// Other public pages (stall forms, status) get a short fade.
export const transitionFor = (path: string): TransitionStyle => exact(path)?.transition ?? "fade";

export const labelFor = (path: string) => exact(path)?.label ?? "";
