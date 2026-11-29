"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { animates, labelFor, transitionFor } from "@/lib/routes";
import { ballIn, ballOut, boxesIn, boxesOut, kineticIn, kineticOut } from "./overlays";

// Page transitions, one style per destination (see lib/routes.ts). The next page starts loading
// on click, in parallel with the "out" half, so an animation never adds waiting time.
// Reduced motion and organizer pages navigate plainly.

type ViewTransitionDoc = Document & {
  startViewTransition?: (update: () => Promise<void>) => { finished: Promise<void> };
};

// Keep in step with the CSS for the cover and fade styles in globals.css.
const OUT_MS = { cover: 500, fade: 200 } as const;
const IN_MS = { cover: 520, fade: 450 } as const;

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

// Static, non-interactive copy of the page body (main + footer), pinned where it is on screen.
function freezePage() {
  const main = document.querySelector("main");
  const ghost = document.createElement("div");
  ghost.className = "tx-ghost";
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  if (main) {
    ghost.style.top = `${main.getBoundingClientRect().top}px`;
    ghost.append(main.cloneNode(true));
    const footer = document.querySelector("body > .footer");
    if (footer) ghost.append(footer.cloneNode(true));
  }
  document.body.append(ghost);
  return ghost;
}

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

  // Starts the navigation now; the promise settles when the new page is on screen.
  const go = useCallback(
    (path: string, href: string) => {
      const loaded = new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, 8000); // never leave the page covered
        waiting.current = { path, resolve: () => { window.clearTimeout(timer); resolve(); } };
      });
      router.push(href);
      return loaded;
    },
    [router],
  );

  const navigate = useCallback(
    async (path: string, href: string, source: Element) => {
      const root = document.documentElement;
      const doc = document as ViewTransitionDoc;
      let style = transitionFor(path);
      if (style === "expand" && !doc.startViewTransition) style = "fade";
      busy.current = true;
      try {
        if (style === "ball" || style === "boxes" || style === "kinetic") {
          // A frozen copy of the current page stays on screen while the overlay plays over it.
          // The real page swaps to the new one underneath (loading meanwhile), hidden until covered.
          const ghost = freezePage();
          root.dataset.tx = "hold";
          const loaded = go(path, href);
          await (style === "ball" ? ballIn() : style === "boxes" ? boxesIn() : kineticIn(labelFor(path)));
          await loaded;
          ghost.remove();
          delete root.dataset.tx;
          await (style === "ball" ? ballOut() : style === "boxes" ? boxesOut() : kineticOut());
        } else if (style === "expand") {
          const card = (source.closest("[data-vt-source]") as HTMLElement | null) ?? (source as HTMLElement);
          root.dataset.vt = "expand";
          card.style.viewTransitionName = "vt-expand";
          const t = doc.startViewTransition!(async () => {
            // The old page is captured; hand the name over to the new page's header.
            card.style.viewTransitionName = "";
            root.dataset.vtNew = "";
            await go(path, href);
          });
          await t.finished.catch(() => {});
          delete root.dataset.vt;
          delete root.dataset.vtNew;
        } else {
          root.dataset.tx = `${style}-out`;
          await Promise.all([go(path, href), wait(OUT_MS[style])]);
          root.dataset.tx = `${style}-in`;
          await wait(IN_MS[style]);
          delete root.dataset.tx;
        }
      } finally {
        busy.current = false;
      }
    },
    [go],
  );

  useEffect(() => {
    const linkFrom = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return null;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return null;
      if (!animates(url.pathname) || !animates(location.pathname)) return null;
      return { a, url };
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const hit = linkFrom(e);
      if (!hit || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault(); // next/link skips its own navigation when the event is already handled
      if (busy.current) return;
      void navigate(hit.url.pathname, hit.url.pathname + hit.url.search + hit.url.hash, hit.a);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
    };
  }, [navigate]);

  return children;
}
