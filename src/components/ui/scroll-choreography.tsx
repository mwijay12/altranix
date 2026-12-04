"use client";
import { useRef, useSyncExternalStore, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

const mobileQuery = "(max-width: 767px)";
const subscribeMobile = (notify: () => void) => { const query = window.matchMedia(mobileQuery); query.addEventListener("change", notify); return () => query.removeEventListener("change", notify); };
const isMobile = () => window.matchMedia(mobileQuery).matches;
const serverMobile = () => false;

/** Local scroll-driven wrappers; content remains visible without JavaScript. */
export function PlatformUnfold({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const mobile = useSyncExternalStore(subscribeMobile, isMobile, serverMobile);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 38%"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [mobile ? 7 : 10, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [.93, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const opacity = useTransform(scrollYProgress, [0, 1], [.82, 1]);
  return <motion.div ref={ref} className={className} style={reduced ? undefined : { transformPerspective: 1200, rotateX, scale, y, opacity }}>{children}</motion.div>;
}

export function WorkAperture({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const clipPath = useTransform(scrollYProgress, [0, .4], ["inset(7% 4% round 28px)", "inset(0% 0% round 16px)"]);
  return <motion.div ref={ref} className={className} style={reduced ? undefined : {clipPath, WebkitClipPath: clipPath}}>{children}</motion.div>;
}

export function WorkApertureMedia({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-3%", "3%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.07, 1.01]);
  return <motion.div ref={ref} className={className} style={reduced ? undefined : { y, scale }}>{children}</motion.div>;
}

export function WorkApertureMark({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-18, 22]);
  return <motion.div ref={ref} className={className} style={reduced ? undefined : {rotate}} aria-hidden="true">{children}</motion.div>;
}

export function ScrollSpin({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-16, 16]);
  const scale = useTransform(scrollYProgress, [0, 1], [.94, 1.03]);
  return <motion.div ref={ref} className={className} style={reduced ? undefined : {rotate, scale}}>{children}</motion.div>;
}

export function TierSettle({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 60%"] });
  const y = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const opacity = useTransform(scrollYProgress, [0, .6], [.75, 1]);
  return <motion.div ref={ref} className={className} style={reduced ? undefined : {y, opacity}}>{children}</motion.div>;
}

export function CapabilityReveal({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 70%"] });
  const scale = useTransform(scrollYProgress, [0, 1], [.97, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [20, 0]);
  const opacity = useTransform(scrollYProgress, [0, 1], [.92, 1]);
  return <motion.div ref={ref} id={id} className={className} style={reduced ? undefined : {scale, y, opacity}}>{children}</motion.div>;
}
