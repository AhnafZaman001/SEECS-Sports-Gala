"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["/", "Home"],
  ["/matches", "Matches"],
  ["/pre-gala", "Pre-gala"],
  ["/media", "Media"],
  ["/reps", "Batch reps"],
  ["/sponsors", "Sponsors"],
  ["/stalls", "Stalls"],
] as const;

export default function SiteNav() {
  const path = usePathname();
  return (
    <nav className="sitenav" aria-label="Main">
      {LINKS.map(([href, label]) => {
        const active = href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}>{label}</Link>
        );
      })}
    </nav>
  );
}
