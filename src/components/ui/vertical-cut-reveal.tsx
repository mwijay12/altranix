"use client";

import { Fragment, useRef, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { DURATION, EASE_OUT, STAGGER } from "@/lib/motion";

/** Words remain visible even if an observer or animation fails. */
export function VerticalCutReveal({ children, delay = 0, decoration }: { children: string; delay?: number; decoration?: { word: string; node: ReactNode } }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: "some" });
  return <span ref={ref}>
    <span className="sr-only">{children}</span>
    <span aria-hidden="true">{children.split(" ").map((word, index) => <Fragment key={index}>
      {index > 0 && " "}
      <span style={{ display: "inline-block", position: "relative", isolation: "isolate" }}>
      {decoration?.word === word && decoration.node}
      <motion.span style={{ display: "inline-block", position: "relative", zIndex: 1, pointerEvents: "none" }} initial={false}
        animate={!reduced && inView ? { y: [0, -8, 0] } : { y: 0 }}
        transition={!reduced && inView ? { duration: DURATION.line, ease: EASE_OUT, delay: delay + Math.min(index * STAGGER.base, STAGGER.cap) } : { duration: 0 }}
      >{word}</motion.span>
      </span>
    </Fragment>)}</span>
  </span>;
}
