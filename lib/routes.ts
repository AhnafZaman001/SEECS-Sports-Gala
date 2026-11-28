// One place for each public page's chapter number, nav label and page-transition style.

export type TransitionStyle = "morph" | "cover" | "expand" | "kinetic" | "none";

type Route = { href: string; label: string; chapter: string; transition: TransitionStyle };

export const ROUTES: Route[] = [
  { href: "/", label: "Home", chapter: "01", transition: "morph" },
  { href: "/matches", label: "Matches", chapter: "02", transition: "cover" },
  { href: "/pre-gala", label: "Pre-gala", chapter: "03", transition: "cover" },
  { href: "/media", label: "Media", chapter: "04", transition: "expand" },
  { href: "/reps", label: "Batch reps", chapter: "05", transition: "kinetic" },
  { href: "/sponsors", label: "Sponsors", chapter: "06", transition: "expand" },
  { href: "/stalls", label: "Stalls", chapter: "06", transition: "morph" },
];

const exact = (path: string) => ROUTES.find((r) => r.href === path);

// Section a path belongs to, e.g. /stalls/student -> /stalls (for the nav underline).
export const sectionFor = (path: string) =>
  path === "/" ? ROUTES[0] : ROUTES.find((r) => r.href !== "/" && (path === r.href || path.startsWith(`${r.href}/`)));

export const chapterFor = (path: string) => (path.startsWith("/admin") ? "07" : sectionFor(path)?.chapter ?? "");

// Only the public landing pages animate. Stall forms, status and admin pages navigate plainly.
export const transitionFor = (path: string): TransitionStyle => exact(path)?.transition ?? "none";

export const labelFor = (path: string) => exact(path)?.label ?? "";
