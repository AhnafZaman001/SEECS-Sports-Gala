import gsap from "gsap";

// GSAP overlays for the "morph" (Home, Stalls) and "kinetic" (Batch reps) page transitions.
// Built once on first use, kept out of React so route changes never unmount them mid-animation.
// Each has an "in" half (covers the page) and an "out" half (reveals the new page).

const SVG = "http://www.w3.org/2000/svg";

// Matching path shapes (same commands) so GSAP can tween the numbers in "d".
const FROM_BELOW = {
  flat: "M 0 100 V 100 Q 50 100 100 100 V 100 z",
  curve: "M 0 100 V 50 Q 50 0 100 50 V 100 z",
  full: "M 0 100 V 0 Q 50 0 100 0 V 100 z",
};
const TO_ABOVE = {
  full: "M 0 0 V 100 Q 50 100 100 100 V 0 z",
  curve: "M 0 0 V 50 Q 50 100 100 50 V 0 z",
  flat: "M 0 0 V 0 Q 50 0 100 0 V 0 z",
};

let morph: { root: HTMLDivElement; back: SVGPathElement; front: SVGPathElement } | null = null;

function morphEls() {
  if (morph) return morph;
  const root = document.createElement("div");
  root.className = "tx tx-morph";
  root.setAttribute("aria-hidden", "true");
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("preserveAspectRatio", "none");
  const back = document.createElementNS(SVG, "path");
  back.setAttribute("class", "tx-morph-back");
  const front = document.createElementNS(SVG, "path");
  front.setAttribute("class", "tx-morph-front");
  svg.append(back, front);
  root.append(svg);
  document.body.append(root);
  return (morph = { root, back, front });
}

const play = (tl: gsap.core.Timeline) => new Promise<void>((resolve) => { tl.eventCallback("onComplete", () => resolve()); });

// Cover: an orange curve sweeps up with the ink curve right behind it (~0.55s).
export function morphIn() {
  const { root, back, front } = morphEls();
  gsap.set(root, { visibility: "visible" });
  gsap.set([back, front], { attr: { d: FROM_BELOW.flat } });
  const tl = gsap.timeline();
  tl.to(back, { duration: 0.3, ease: "power3.in", attr: { d: FROM_BELOW.curve } })
    .to(back, { duration: 0.18, ease: "power2.out", attr: { d: FROM_BELOW.full } })
    .to(front, { duration: 0.3, ease: "power3.in", attr: { d: FROM_BELOW.curve } }, 0.07)
    .to(front, { duration: 0.18, ease: "power2.out", attr: { d: FROM_BELOW.full } }, ">");
  return play(tl);
}

// Reveal: both curves lift away upward (~0.55s).
export function morphOut() {
  const { root, back, front } = morphEls();
  gsap.set([back, front], { attr: { d: TO_ABOVE.full } });
  const tl = gsap.timeline();
  tl.to(front, { duration: 0.22, ease: "power2.in", attr: { d: TO_ABOVE.curve } }, 0)
    .to(front, { duration: 0.28, ease: "power3.out", attr: { d: TO_ABOVE.flat } })
    .to(back, { duration: 0.22, ease: "power2.in", attr: { d: TO_ABOVE.curve } }, 0.07)
    .to(back, { duration: 0.28, ease: "power3.out", attr: { d: TO_ABOVE.flat } })
    .set(root, { visibility: "hidden" });
  return play(tl);
}

// Kinetic (to Batch reps): rows of huge rotating type.
let kinetic: { root: HTMLDivElement; rows: HTMLDivElement[] } | null = null;

// Even rows travel left, odd rows travel right (xPercent of a row four phrases wide).
const ROWS = 7;

function kineticEls() {
  if (kinetic) return kinetic;
  const root = document.createElement("div");
  root.className = "tx tx-kinetic";
  root.setAttribute("aria-hidden", "true");
  const stage = document.createElement("div");
  stage.className = "tx-kinetic-stage";
  const rows = Array.from({ length: ROWS }, (_, i) => {
    const row = document.createElement("div");
    row.className = `tx-kinetic-row${i % 2 ? " is-outline" : ""}`;
    stage.append(row);
    return row;
  });
  root.append(stage);
  document.body.append(root);
  return (kinetic = { root, rows });
}

export function kineticIn(label: string) {
  const { root, rows } = kineticEls();
  const phrase = `${label} · Settle it · `.toUpperCase();
  rows.forEach((row) => { row.textContent = phrase.repeat(4); });
  gsap.set(root, { visibility: "visible", clipPath: "inset(100% 0% 0% 0%)" });
  gsap.set(rows, { xPercent: (i) => (i % 2 ? -45 : -5) });
  const tl = gsap.timeline();
  tl.to(root, { duration: 0.42, clipPath: "inset(0% 0% 0% 0%)", ease: "power3.inOut" })
    .to(rows, { duration: 0.6, xPercent: -25, ease: "power3.out", stagger: 0.03 }, 0);
  return play(tl);
}

export function kineticOut() {
  const { root, rows } = kineticEls();
  const tl = gsap.timeline();
  tl.to(rows, { duration: 0.55, xPercent: (i) => (i % 2 ? -5 : -45), ease: "power2.in", stagger: 0.02 }, 0)
    .to(root, { duration: 0.42, clipPath: "inset(0% 0% 100% 0%)", ease: "power3.inOut" }, 0.15)
    .set(root, { visibility: "hidden" });
  return play(tl);
}
