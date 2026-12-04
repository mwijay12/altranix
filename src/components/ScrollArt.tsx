"use client";
import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/** Decorative parallax, with a static server and reduced-motion presentation. */
export function ScrollArt({ className, children, tilt = 4 }: { className?: string; children: ReactNode; tilt?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-10, 10]);
  const rotate = useTransform(scrollYProgress, [0, 1], [-tilt, tilt]);
  return <div ref={ref} className={className} aria-hidden="true"><motion.div style={reduced ? undefined : { y, rotate }}>{children}</motion.div></div>;
}
