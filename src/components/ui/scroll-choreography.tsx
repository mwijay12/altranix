"use client";
import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/** Local scroll-driven wrappers; content remains visible without JavaScript. */
export function PlatformUnfold({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 40%"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [12, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [.92, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [28, 0]);
  return <motion.div ref={ref} className={className} style={reduced ? undefined : { perspective: 1200, rotateX, scale, y }}>{children}</motion.div>;
}

export function WorkAperture({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const clipPath = useTransform(scrollYProgress, [0, .4], ["inset(8% 5% round 28px)", "inset(0% 0% round 16px)"]);
  return <motion.div ref={ref} className={className} style={reduced ? undefined : {clipPath}}>{children}</motion.div>;
}

export function TierSettle({ children, className, popular = false }: { children: ReactNode; className?: string; popular?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 60%"] });
  const y = useTransform(scrollYProgress, [0, 1], [24, popular ? -6 : 0]);
  const opacity = useTransform(scrollYProgress, [0, .6], [.75, 1]);
  return <motion.div ref={ref} className={className} style={reduced ? undefined : {y, opacity}}>{children}</motion.div>;
}

export function CapabilityReveal({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, .25, .8, 1], [.97, 1, 1, .96]);
  const opacity = useTransform(scrollYProgress, [0, .16, .9, 1], [.85, 1, 1, .8]);
  return <motion.div ref={ref} id={id} className={className} style={reduced ? undefined : {scale, opacity}}>{children}</motion.div>;
}
