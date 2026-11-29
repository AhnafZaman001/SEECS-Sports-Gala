"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Scroll motion from the Settle It design, set up again on every page:
//   .reveal - headlines rise and fade in as their section reaches the middle of the screen
//   .blob   - paint blobs drift in from the side and rotate, tied to scroll position
// Off with reduced motion (everything is simply shown).
export default function ScrollFX() {
  const path = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("main .reveal").forEach((el) => {
        gsap.from(el, {
          y: 100,
          opacity: 0,
          duration: 1,
          ease: "power4.out",
          scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none reverse" },
        });
      });
      gsap.utils.toArray<HTMLElement>("main .blob").forEach((el) => {
        const section = el.parentElement ?? el;
        gsap.from(el, {
          x: el.classList.contains("blob-tr") ? 100 : -100,
          rotation: 45,
          ease: "none",
          scrollTrigger: { trigger: section, start: "top bottom", end: "top 20%", scrub: 1 },
        });
      });
    });
    // Images and fonts can shift layout after load; re-measure once things settle.
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => { window.clearTimeout(t); ctx.revert(); };
  }, [path]);

  return null;
}
