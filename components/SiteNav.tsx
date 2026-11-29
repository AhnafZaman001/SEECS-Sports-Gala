"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { SPORTRON_URL } from "@/lib/links";
import { ROUTES, sectionFor } from "@/lib/routes";

const SPRING = { type: "spring", stiffness: 420, damping: 34, mass: 0.8 } as const;

type MatchLinks = { teams: string; schedule: string; results: string };

// Fixed header: brand (orange bar + "Settle It") on the left, nav pill in the middle. Matches has a
// dropdown of Sportron links. On phones the tabs fold into a hamburger menu. The header slides
// away while scrolling down and comes back on scrolling up.
export default function SiteNav({ matches }: { matches: MatchLinks }) {
  const path = usePathname();
  const active = sectionFor(path)?.href;
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lastY = useRef(0);
  const menuBtn = useRef<HTMLButtonElement>(null);

  const sub = [
    ["Teams", matches.teams],
    ["Fixtures & schedule", matches.schedule],
    ["Results", matches.results],
  ] as const;

  // Close menus on navigation.
  useEffect(() => { setMenuOpen(false); setDropOpen(false); }, [path]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      const delta = y - lastY.current;
      if (Math.abs(delta) > 6) {
        setHidden(delta > 0 && y > 120);
        lastY.current = y;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen && !dropOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (menuOpen) menuBtn.current?.focus();
      setMenuOpen(false);
      setDropOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen, dropOpen]);

  return (
    <div className={`chrome${hidden && !menuOpen ? " is-hidden" : ""}${scrolled || menuOpen ? " is-solid" : ""}`}>
      <div className="navbar">
        <Link href="/" className="brand" aria-label="SEECS Sports Gala, home">
          <span className="brand-bar" aria-hidden="true" />
          <span className="brand-name" aria-hidden="true">Settle It</span>
        </Link>

        <LayoutGroup id="sitenav">
          <nav className="sitenav" aria-label="Main">
            {ROUTES.map(({ href, label }) => (
              <div
                key={href}
                className={`sitenav-item${href === "/matches" ? " has-drop" : ""}${href === "/matches" && dropOpen ? " is-open" : ""}`}
                onMouseLeave={href === "/matches" ? () => setDropOpen(false) : undefined}
              >
                <Link href={href} aria-current={href === active ? "page" : undefined}>
                  {label}
                  {href === active && <motion.span className="sitenav-mark" layoutId="sitenav-mark" transition={SPRING} />}
                </Link>
                {href === "/matches" && (
                  <>
                    <button
                      type="button"
                      className="drop-toggle"
                      aria-expanded={dropOpen}
                      aria-controls="matches-drop"
                      aria-label="Match links on Sportron"
                      onClick={() => setDropOpen((o) => !o)}
                    >
                      <span aria-hidden="true">▾</span>
                    </button>
                    <ul className="drop" id="matches-drop">
                      {sub.map(([label, url]) => (
                        <li key={label}>
                          <a href={url} target="_blank" rel="noopener noreferrer">
                            {label} <span aria-hidden="true">↗</span>
                            <span className="sr-only">(opens Sportron)</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            ))}
            <div className="sitenav-item">
              <a href={SPORTRON_URL} target="_blank" rel="noopener noreferrer" className="sitenav-sportron">
                Sportron <span aria-hidden="true">↗</span>
              </a>
            </div>
          </nav>
        </LayoutGroup>

        <button
          ref={menuBtn}
          type="button"
          className={`burger${menuOpen ? " is-open" : ""}`}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span className="sr-only">{menuOpen ? "Close menu" : "Menu"}</span>
          <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.nav
            id="mobile-menu"
            className="mobile-menu"
            aria-label="Main"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.2, 0.7, 0.1, 1] }}
          >
            <ul>
              {ROUTES.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} aria-current={href === active ? "page" : undefined}>{label}</Link>
                  {href === "/matches" && (
                    <ul className="mobile-sub">
                      {sub.map(([label, url]) => (
                        <li key={label}>
                          <a href={url} target="_blank" rel="noopener noreferrer">
                            {label} <span aria-hidden="true">↗</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
              <li>
                <a href={SPORTRON_URL} target="_blank" rel="noopener noreferrer" className="mobile-sportron">
                  Sportron <span aria-hidden="true">↗</span>
                </a>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
