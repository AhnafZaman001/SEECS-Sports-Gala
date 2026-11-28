"use client";

import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

const SPRING = { stiffness: 260, damping: 22, mass: 0.6 };

// 3D tilt card (after Aceternity's "3D Card"), rebuilt with Motion springs and the site's own CSS.
// The card leans toward the pointer and a soft glare follows it. Off for touch and reduced motion.
export default function TiltCard({
  children,
  className = "",
  max = 10,
  ...rest
}: { children: React.ReactNode; className?: string; max?: number } & React.HTMLAttributes<HTMLDivElement>) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), SPRING);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), SPRING);
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgb(255 255 255 / .22), transparent 55%)`;

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const leave = () => { px.set(0.5); py.set(0.5); };

  return (
    <div className="tilt" onPointerMove={move} onPointerLeave={leave}>
      <motion.div className={`tilt-card ${className}`} style={reduce ? undefined : { rotateX, rotateY }} {...(rest as object)}>
        {children}
        {!reduce && <motion.span className="tilt-glare" style={{ backgroundImage: glare }} aria-hidden="true" />}
      </motion.div>
    </div>
  );
}
