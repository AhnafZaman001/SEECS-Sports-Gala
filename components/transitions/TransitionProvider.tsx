"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { labelFor, transitionFor } from "@/lib/routes";
import { kineticIn, kineticOut, morphIn, morphOut } from "./overlays";

// Page transitions, one style per destination (see lib/routes.ts):
//   morph   - GSAP: an SVG curve sweeps up over the page, then away (Codrops "Morphing Page Transition")
//   cover   - View Transitions: an orange panel wipes the old page off and the new one on
//   expand  - View Transitions: the clicked card or link grows into the new page's masthead
//   kinetic - GSAP: rows of huge rotating type cover the page, then slide out
// Anything else, reduced motion, or a browser without support: a normal navigation.

type ViewTransitionDoc = Document & {
  startViewTransition?: (update: () => Promise<void>) => { finished: Promise<void> };
};

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const waiting = useRef<{ path: string; resolve: () => void } | null>(null);
  const busy = useRef(false);

  // Resolves once the new route has rendered.
  useLayoutEffect(() => {
    if (waiting.current?.path === pathname) {
      waiting.current.resolve();
      waiting.current = null;
    }
  }, [pathname]);

  const go = useCallback(
    (path: string, href: string) =>
      new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, 8000); // never leave the page covered
        waiting.current = { path, resolve: () => { window.clearTimeout(timer); resolve(); } };
        router.push(href);
      }),
    [router],
  );

  const navigate = useCallback(
    async (path: string, href: string, source: Element) => {
      const style = transitionFor(path);
      const doc = document as ViewTransitionDoc;
      busy.current = true;
      try {
        if (style === "morph") {
          await morphIn(labelFor(path));
          await go(path, href);
          await morphOut();
        } else if (style === "kinetic") {
          await kineticIn(labelFor(path));
          await go(path, href);
          await kineticOut();
        } else if (doc.startViewTransition) {
          const root = document.documentElement;
          const card = style === "expand" ? (source.closest("[data-vt-source]") as HTMLElement | null) ?? (source as HTMLElement) : null;
          root.dataset.vt = style;
          if (card) card.style.viewTransitionName = "vt-expand";
          const t = doc.startViewTransition(async () => {
            // The old page is captured; hand the name over to the new page's masthead.
            if (card) card.style.viewTransitionName = "";
            root.dataset.vtNew = "";
            await go(path, href);
          });
          await t.finished.catch(() => {});
          delete root.dataset.vt;
          delete root.dataset.vtNew;
        } else {
          await go(path, href);
        }
      } finally {
        busy.current = false;
      }
    },
    [go],
  );

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      if (transitionFor(url.pathname) === "none" || reducedMotion()) return;
      e.preventDefault(); // next/link skips its own navigation when the event is already handled
      if (busy.current) return;
      void navigate(url.pathname, url.pathname + url.search + url.hash, a);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [navigate]);

  return children;
}
