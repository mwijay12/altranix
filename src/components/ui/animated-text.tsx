"use client";

import { Fragment, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import { DURATION, EASE_OUT, STAGGER } from "@/lib/motion";

const subscribe = () => () => {};

type AnimatedTextProps = {
  text: string;
  active: boolean;
  delay?: number;
};

/** Accessible, progressively enhanced letter reveal, adapted for the journey. */
export default function AnimatedText({ text, active, delay = 0 }: AnimatedTextProps) {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const reduced = useReducedMotion();
  const enabled = hydrated && !reduced;
  let characterIndex = 0;

  return <span>
    <span className="sr-only">{text}</span>
    <span aria-hidden="true">{text.split(" ").map((word, wordIndex) => <Fragment key={wordIndex}>
      {wordIndex > 0 && " "}
      <span style={{ display: "inline-block", whiteSpace: "nowrap" }}>{Array.from(word).map((letter, index) => {
        const order = characterIndex++;
        return <motion.span key={index} style={{ display: "inline-block" }} initial={false}
          animate={!enabled || active ? { y: 0, opacity: 1 } : { y: 14, opacity: 0 }}
          transition={!enabled ? { duration: 0 } : { duration: DURATION.reveal, ease: EASE_OUT, delay: active ? delay + Math.min(order * STAGGER.tight, STAGGER.cap) : 0 }}
        >{letter}</motion.span>;
      })}</span>
    </Fragment>)}</span>
  </span>;
}
