"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { animates } from "@/lib/routes";

// One page transition for the whole public site: the page fades out and the next one fades in
// while rising slightly. The next page starts loading on click, in parallel with the fade-out,
// so the animation never adds waiting time. Timings live in globals.css ("Page transition").
// Reduced motion, modified clicks and organizer pages navigate normally.

const OUT_MS = 200; // keep in step with the CSS fade-out
const IN_MS = 450; // keep in step with the CSS fade-in

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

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

  const navigate = useCallback(
    async (path: string, href: string) => {
      const root = document.documentElement;
      busy.current = true;
      root.dataset.tx = "out";
      const loaded = new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, 8000); // never leave the page hidden
        waiting.current = { path, resolve: () => { window.clearTimeout(timer); resolve(); } };
      });
      router.push(href); // starts loading now, while the old page fades out
      await Promise.all([loaded, wait(OUT_MS)]);
      root.dataset.tx = "in";
      await wait(IN_MS);
      delete root.dataset.tx;
      busy.current = false;
    },
    [router],
  );

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      if (!animates(url.pathname) || !animates(location.pathname)) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault(); // next/link skips its own navigation when the event is already handled
      if (busy.current) return;
      void navigate(url.pathname, url.pathname + url.search + url.hash);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [navigate]);

  return children;
}
