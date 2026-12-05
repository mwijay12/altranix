"use client";

import { useRef, useSyncExternalStore } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { DURATION, STAGGER } from "@/lib/motion";
import { cn } from "@/lib/utils";
import styles from "./dia-text.module.css";

const subscribe = () => () => {};

/** Dia-inspired colour-band reveal, with readable server-rendered and reduced-motion text. */
export function DiaText({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const reduced = useReducedMotion();
  const enabled = hydrated && !reduced;
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  // Leave time for the route curtain to lift before the colour band travels across the text.
  const timing = { duration: DURATION.line * 3.4, delay: DURATION.line + STAGGER.base + delay, ease: "linear" as const };
  return <span ref={ref} className={cn(styles.text, className)} aria-label={text}>
    <motion.span key={enabled ? "animated" : "static"} className={styles.base} aria-hidden="true"
      initial={enabled ? { clipPath: "inset(0 100% 0 0)" } : false}
      animate={{ clipPath: !enabled || inView ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }}
      transition={enabled ? timing : { duration: 0 }}
    >{text}</motion.span>
    {enabled && <motion.span aria-hidden="true" className={styles.sweep}
      initial={{ clipPath: "inset(0 100% 0 0)" }}
      animate={inView ? { clipPath: ["inset(0 100% 0 0)", "inset(0 66% 0 0)", "inset(0 0% 0 66%)", "inset(0 0 0 100%)"] } : { clipPath: "inset(0 100% 0 0)" }}
      transition={{ ...timing, times: [0, .17, .83, 1] }}
    >{text}</motion.span>}
  </span>;
}
export const DiaTextReveal = DiaText;
