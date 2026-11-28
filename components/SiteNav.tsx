"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ROUTES, chapterFor, sectionFor } from "@/lib/routes";

const SPRING = { type: "spring", stiffness: 420, damping: 34, mass: 0.8 } as const;

// Header and nav live in the root layout, so they persist across pages and the
// underline can spring (shared layoutId) from the old page's link to the new one.
export default function SiteNav() {
  const path = usePathname();
  const active = sectionFor(path)?.href;
  const chapter = chapterFor(path);

  return (
    <div className="chrome">
      <header className="header">
        <Link href="/" className="brand">SEECS Sports Gala</Link>
        <span className="chapter" aria-hidden="true">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={chapter}
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={SPRING}
            >
              {chapter}
            </motion.span>
          </AnimatePresence>
        </span>
      </header>
      <LayoutGroup id="sitenav">
        <nav className="sitenav" aria-label="Main">
          {ROUTES.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={href === active ? "page" : undefined}>
              {label}
              {href === active && <motion.span className="sitenav-mark" layoutId="sitenav-mark" transition={SPRING} />}
            </Link>
          ))}
        </nav>
      </LayoutGroup>
    </div>
  );
}
