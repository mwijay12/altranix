"use client";

import { Fragment, useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { DURATION, EASE_OUT, STAGGER } from "@/lib/motion";

/** Words remain visible even if an observer or animation fails. */
export function VerticalCutReveal({ children, delay = 0 }: { children: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: "some" });
  return <span ref={ref} aria-label={children}>
    <span aria-hidden="true">{children.split(" ").map((word, index) => <Fragment key={index}>
      {index > 0 && " "}
      <motion.span style={{ display: "inline-block" }} initial={false}
        animate={!reduced && inView ? { y: [0, -8, 0] } : { y: 0 }}
        transition={!reduced && inView ? { duration: DURATION.line, ease: EASE_OUT, delay: delay + Math.min(index * STAGGER.base, STAGGER.cap) } : { duration: 0 }}
      >{word}</motion.span>
    </Fragment>)}</span>
  </span>;
}
