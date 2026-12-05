"use client";

import { Fragment, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import { DURATION, EASE_OUT, STAGGER, VIEWPORT_ONCE } from "@/lib/motion";

const subscribe = () => () => {};

/** Word-by-word vertical cuts, progressively enhanced so the text is always readable without JS. */
export function VerticalCutReveal({ children, delay = 0 }: { children: string; delay?: number }) {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const reduced = useReducedMotion();
  const enabled = hydrated && !reduced;
  return <span aria-label={children}>
    <span aria-hidden="true">{children.split(" ").map((word, index) => <Fragment key={index}>
      {index > 0 && " "}
      <span style={{ display: "inline-block", overflow: "clip", verticalAlign: "top", paddingBottom: ".12em", marginBottom: "-.12em" }}>
        <motion.span key={enabled ? "animated" : "static"} style={{ display: "inline-block" }}
          initial={enabled ? { y: "110%" } : false}
          whileInView={{ y: "0%" }}
          viewport={VIEWPORT_ONCE}
          transition={enabled ? { duration: DURATION.line, ease: EASE_OUT, delay: delay + Math.min(index * STAGGER.base, STAGGER.cap) } : { duration: 0 }}
        >{word}</motion.span>
      </span>
    </Fragment>)}</span>
  </span>;
}
