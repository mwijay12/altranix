"use client";

import { useRef, useSyncExternalStore } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import styles from "@/app/process/process.module.css";

const subscribe = () => () => {};

export function ProcessCompass() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-12, 20]);
  const y = useTransform(scrollYProgress, [0, 1], [-12, 12]);
  return <div ref={ref} className={styles.heroArt} aria-hidden="true"><motion.svg style={reduced ? undefined : { rotate, y }} viewBox="0 0 260 260" fill="none"><circle cx="130" cy="130" r="104"/><circle cx="130" cy="130" r="70"/><path d="M26 130h208M130 26v208M58 58l144 144M202 58L58 202"/><circle cx="130" cy="130" r="12"/></motion.svg></div>;
}

export function ProcessClosingPath() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "center 55%"] });
  const y = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const length = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const firstScale = useTransform(scrollYProgress, [.28, .38], [.5, 1]);
  const secondScale = useTransform(scrollYProgress, [.61, .71], [.5, 1]);
  const firstOpacity = useTransform(scrollYProgress, [.28, .38], [.2, 1]);
  const secondOpacity = useTransform(scrollYProgress, [.61, .71], [.2, 1]);
  const enabled = hydrated && !reduced;
  return <motion.div ref={ref} data-process-art className={styles.finalArt} style={enabled ? { y } : undefined} aria-hidden="true"><svg viewBox="0 0 800 400" fill="none">
    <motion.path className={styles.finalPath} d="M-20 310C140 310 106 92 270 92S397 297 532 297 642 80 820 80" style={enabled ? { pathLength: length } : undefined}/>
    <motion.circle cx="270" cy="92" r="8" style={enabled ? { scale: firstScale, opacity: firstOpacity, transformOrigin: "center" } : undefined}/><motion.circle cx="532" cy="297" r="8" style={enabled ? { scale: secondScale, opacity: secondOpacity, transformOrigin: "center" } : undefined}/>
    <path d="M240 92h60M270 62v60M502 297h60M532 267v60"/>
  </svg></motion.div>;
}
