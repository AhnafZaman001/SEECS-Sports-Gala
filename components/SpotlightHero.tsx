"use client";

import { useRef } from "react";

// Spotlight hero (after Aceternity's "Spotlight"), rebuilt in plain CSS: a blurred beam sweeps
// in on load, and a soft light follows the pointer. The pointer only sets two CSS variables.
export default function SpotlightHero({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const move = (e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <section ref={ref} className="spotlight-hero" onPointerMove={move}>
      <svg className="spotlight-beam" viewBox="0 0 3787 2842" fill="none" aria-hidden="true">
        <defs>
          <filter id="spotlight-blur" x="0.86" y="0.84" width="3785" height="2840" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="151" />
          </filter>
        </defs>
        <ellipse cx="1924.71" cy="273.501" rx="1924.71" ry="273.501" transform="matrix(-0.822 -0.569 -0.569 0.822 3631.88 2291.09)" filter="url(#spotlight-blur)" />
      </svg>
      <div className="spotlight-follow" aria-hidden="true" />
      {children}
    </section>
  );
}
