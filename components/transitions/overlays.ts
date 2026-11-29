import gsap from "gsap";

// GSAP overlays for the "ball", "boxes" and "kinetic" page transitions.
// Built once on first use, kept out of React so route changes never unmount them mid-animation.
// Each has an "in" half (covers the page) and an "out" half (reveals the new page).

const play = (tl: gsap.core.Timeline) => new Promise<void>((resolve) => { tl.eventCallback("onComplete", () => resolve()); });

// Ball (to Home): an orange ball drops in, bounces twice on the bottom edge, then grows from
// where it landed until it fills the screen (~0.9s). Out: it shrinks away there (~0.3s).
let ball: { root: HTMLDivElement; core: HTMLDivElement } | null = null;

function ballEls() {
  if (ball) return ball;
  const root = document.createElement("div");
  root.className = "tx tx-ball";
  root.setAttribute("aria-hidden", "true");
  const core = document.createElement("div");
  core.className = "tx-ball-core";
  root.append(core);
  document.body.append(root);
  return (ball = { root, core });
}

export function ballIn() {
  const { root, core } = ballEls();
  gsap.set(root, { visibility: "visible", scale: 1 });
  const size = core.offsetWidth || 72;
  const floor = window.innerHeight - size;
  const x = window.innerWidth / 2 - size / 2;
  // Scale at which the ball's radius reaches the farthest screen corner from where it sits.
  const cover = (2 * Math.hypot(window.innerWidth / 2 + size, window.innerHeight)) / size;
  gsap.set(root, { x, y: -size });
  gsap.set(core, { scaleX: 1, scaleY: 1 });
  const squash = (tl: gsap.core.Timeline, amount: number) =>
    tl.to(core, { scaleX: 1 + amount, scaleY: 1 - amount, duration: 0.05, ease: "power1.out" })
      .to(core, { scaleX: 1, scaleY: 1, duration: 0.05, ease: "power1.in" });
  const tl = gsap.timeline();
  tl.to(root, { y: floor, duration: 0.24, ease: "power2.in" });
  squash(tl, 0.3);
  tl.to(root, { y: floor - window.innerHeight * 0.24, duration: 0.13, ease: "power2.out" })
    .to(root, { y: floor, duration: 0.13, ease: "power2.in" });
  squash(tl, 0.18);
  tl.to(root, { y: floor - window.innerHeight * 0.07, duration: 0.06, ease: "power2.out" })
    .to(root, { y: floor, duration: 0.06, ease: "power2.in" })
    .to(root, { scale: cover, duration: 0.24, ease: "power2.in" });
  return play(tl);
}

export function ballOut() {
  const { root } = ballEls();
  const tl = gsap.timeline();
  tl.to(root, { scale: 0, duration: 0.3, ease: "power3.inOut" })
    .set(root, { visibility: "hidden" });
  return play(tl);
}

// Boxes (to Stalls): three full-screen boxes in the chapter colours (orange, rust, ink) slide in from the left one after
// another (~0.6s); out, they carry on off the right side, top box first (~0.6s).
let boxes: { root: HTMLDivElement; panels: HTMLDivElement[] } | null = null;

function boxEls() {
  if (boxes) return boxes;
  const root = document.createElement("div");
  root.className = "tx tx-boxes";
  root.setAttribute("aria-hidden", "true");
  const panels = ["blaze", "ch4", "ink"].map((tone) => {
    const panel = document.createElement("div");
    panel.className = `tx-box tx-box-${tone}`;
    root.append(panel);
    return panel;
  });
  document.body.append(root);
  return (boxes = { root, panels });
}

export function boxesIn() {
  const { root, panels } = boxEls();
  gsap.set(root, { visibility: "visible" });
  gsap.set(panels, { xPercent: -101 });
  const tl = gsap.timeline();
  tl.to(panels, { xPercent: 0, duration: 0.42, ease: "power3.inOut", stagger: 0.09 });
  return play(tl);
}

export function boxesOut() {
  const { root, panels } = boxEls();
  const tl = gsap.timeline();
  tl.to([...panels].reverse(), { xPercent: 101, duration: 0.42, ease: "power3.inOut", stagger: 0.09 })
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
