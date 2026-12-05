"use client";

import { motion, useReducedMotion } from "motion/react";
import { DURATION, EASE_OUT, VIEWPORT_ONCE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import styles from "./dia-text.module.css";

/** A Dia-inspired colour sweep over readable, unchanged heading text. */
export function DiaText({ text, className }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={cn(styles.text, className)}>
      {text}
      {!reduced && <motion.span
        aria-hidden="true"
        className={styles.sweep}
        initial={{ clipPath: "inset(0 100% 0 0)" }}
        whileInView={{ clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)", "inset(0 0 0 100%)"] }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: DURATION.line * 2.4, delay: DURATION.line, ease: EASE_OUT }}
      >{text}</motion.span>}
    </span>
  );
}
export const DiaTextReveal = DiaText;
