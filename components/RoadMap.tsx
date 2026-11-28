"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { ROADMAP } from "@/lib/roadmap";

// Scroll-linked timeline: the rail fills as you scroll, and each milestone lights up as it
// reaches the middle of the screen. Without JS or with reduced motion, everything is just shown.
export default function RoadMap() {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    el.classList.add("is-animated");
    const ctx = gsap.context(() => {
      gsap.fromTo(".roadmap-fill", { scaleY: 0 }, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 60%", end: "bottom 60%", scrub: 0.6 },
      });
      gsap.utils.toArray<HTMLElement>(".roadmap-item", el).forEach((item) => {
        gsap.fromTo(item, { autoAlpha: 0.25, x: 40 }, {
          autoAlpha: 1,
          x: 0,
          ease: "power3.out",
          scrollTrigger: {
            trigger: item,
            start: "top 75%",
            end: "top 50%",
            scrub: 0.6,
            onUpdate: (self) => item.classList.toggle("is-lit", self.progress > 0.6),
          },
        });
      });
    }, el);
    return () => { ctx.revert(); el.classList.remove("is-animated"); };
  }, []);

  return (
    <ol className="roadmap" ref={ref}>
      <span className="roadmap-rail" aria-hidden="true"><span className="roadmap-fill" /></span>
      {ROADMAP.map((m, i) => (
        <li className="roadmap-item" key={m.title}>
          <span className="roadmap-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
          <p className={`roadmap-date${m.date === "TBA" ? " is-tba" : ""}`}>{m.date === "TBA" ? "Date TBA" : m.date}</p>
          <h3>{m.title}</h3>
          <p className="muted">{m.text}</p>
        </li>
      ))}
    </ol>
  );
}
