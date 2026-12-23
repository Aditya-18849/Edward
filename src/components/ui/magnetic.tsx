"use client";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

export function Magnetic({ children }: { children: React.ReactNode }) {
  const still = useReducedMotion();
  const spring = { stiffness: 220, damping: 18 };
  const mx = useMotionValue(0), my = useMotionValue(0);
  const x = useSpring(mx, spring), y = useSpring(my, spring);
  return (
    <motion.span
      className="inline-flex max-w-full" style={{ x, y }}
      onPointerMove={(e) => {
        if (still || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left - r.width / 2) * 0.18);
        my.set((e.clientY - r.top - r.height / 2) * 0.28);
      }}
      onPointerLeave={() => { mx.set(0); my.set(0); }}
    >
      {children}
    </motion.span>
  );
}
