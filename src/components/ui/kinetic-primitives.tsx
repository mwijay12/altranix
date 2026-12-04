"use client";

import { Children, cloneElement, isValidElement, useRef, useSyncExternalStore, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "motion/react";

import { DURATION, EASE_EXPO, EASE_OUT, STAGGER, VIEWPORT_ONCE } from "@/lib/motion";

const subscribe = () => () => {};
const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false);
const viewport = VIEWPORT_ONCE;
const expo = EASE_EXPO;
const smooth = EASE_OUT;

/** Server and no-JS markup is visible; motion is progressively enabled after hydration. */
export function MaskedLineReveal({ lines, className, onMount = false, stagger = .065 }: { lines: ReactNode[]; className?: string; onMount?: boolean; stagger?: number }) {
  const hydrated = useHydrated();
  const reduced = useReducedMotion();
  const enabled = hydrated && !reduced;
  const variants: Variants = { hidden: {}, visible: { transition: { staggerChildren: stagger } } };
  const line: Variants = { hidden: { y: "108%" }, visible: { y: "0%", transition: { duration: DURATION.line, ease: expo } } };
  return <motion.span key={enabled ? "animated" : "static"} className={className} variants={variants} initial={enabled ? "hidden" : false} {...(onMount ? { animate: "visible" } : { whileInView: "visible", viewport })}>
    {lines.map((content, index) => <span key={index} style={{ display: "block", overflow: "hidden", paddingBottom: ".12em", marginBottom: "-.12em" }}><motion.span variants={line} style={{ display: "block" }}>{content}</motion.span></span>)}
  </motion.span>;
}

export function HairlineDraw({ className, style }: { className?: string; style?: CSSProperties }) {
  const hydrated = useHydrated();
  const reduced = useReducedMotion();
  const enabled = hydrated && !reduced;
  return <motion.div key={enabled ? "animated" : "static"} aria-hidden="true" className={className} style={{ height: 1, background: "var(--border-hairline)", transformOrigin: "left", ...style }} initial={enabled ? { scaleX: 0 } : false} whileInView={{ scaleX: 1 }} viewport={viewport} transition={{ duration: DURATION.draw, ease: smooth }} />;
}

/** Cap the stagger chain at 330ms, even in long groups. */
export function StaggerGroup({ children, className, delay = 0, stagger = STAGGER.base, as = "div" }: { children: ReactNode; className?: string; delay?: number; stagger?: number; as?: "div" | "ul" }) {
  const hydrated = useHydrated();
  const reduced = useReducedMotion();
  const enabled = hydrated && !reduced;
  const Group = as === "ul" ? motion.ul : motion.div;
  return <Group key={enabled ? "animated" : "static"} className={className} initial={enabled ? "hidden" : false} whileInView="visible" viewport={{ once: true, amount: "some" }} variants={{ hidden: {}, visible: {} }}>
    {Children.map(children, (child, index) => isValidElement<{ index?: number; delay?: number; stagger?: number }>(child) && child.type === StaggerItem ? cloneElement(child as ReactElement<{ index?: number; delay?: number; stagger?: number }>, { index, delay, stagger }) : child)}
  </Group>;
}
export function StaggerItem({ children, className, index = 0, delay = 0, distance = 18, stagger = STAGGER.base, as = "div" }: { children: ReactNode; className?: string; index?: number; delay?: number; distance?: number; stagger?: number; as?: "div" | "li" }) {
  const variants: Variants = { hidden: { opacity: 0, y: distance }, visible: { opacity: 1, y: 0, transition: { duration: DURATION.reveal, ease: smooth, delay: delay + Math.min(Math.min(index * stagger, .33), STAGGER.cap) } } };
  const Item = as === "li" ? motion.li : motion.div;
  return <Item className={className} variants={variants}>{children}</Item>;
}

export function EditorialFrame({ children, className, parallax = false }: { children: ReactNode; className?: string; parallax?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const hydrated = useHydrated();
  const reduced = useReducedMotion();
  const enabled = hydrated && !reduced;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"]);
  return <div ref={ref} className={className} style={{ overflow: "clip", borderRadius: 16 }}>
    <motion.div key={enabled ? "animated" : "static"} style={{ width: "100%", height: "100%" }} initial={enabled ? { clipPath: "inset(10% 0% 0% 0% round 16px)" } : false} whileInView={{ clipPath: "inset(0% 0% 0% 0% round 16px)" }} viewport={viewport} transition={{ duration: DURATION.draw, ease: smooth }}>
      <motion.div style={{ width: "100%", height: "100%" }} initial={enabled ? { scale: 1.08 } : false} whileInView={{ scale: 1 }} viewport={viewport} transition={{ duration: DURATION.draw, ease: smooth }}><motion.div style={{ width: "100%", height: "100%", y: enabled && parallax ? y : 0, scale: enabled && parallax ? 1.1 : 1 }}>{children}</motion.div></motion.div>
    </motion.div>
  </div>;
}

/** Decorative artwork only; it never captures pointer input or adds accessible content. */
export function StudioGlobe({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-10, 14]);
  const y = useTransform(scrollYProgress, [0, 1], [-12, 12]);
  return <div ref={ref} className={className} aria-hidden="true"><motion.svg style={reduced ? undefined : { rotate, y }} viewBox="0 0 240 240" fill="none"><circle cx="120" cy="120" r="93"/><ellipse cx="120" cy="120" rx="40" ry="93"/><path d="M27 120h186M42 73h156M42 167h156M120 27v186"/><circle cx="120" cy="120" r="7"/></motion.svg></div>;
}
