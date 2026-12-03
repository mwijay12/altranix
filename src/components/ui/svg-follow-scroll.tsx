"use client";

import React, { useRef, useSyncExternalStore, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll } from "framer-motion";
import styles from "./svg-follow-scroll.module.css";

/** A narrow, looping route for long editorial timelines. Coordinates are normalized to the viewBox. */
const DEFAULT_PATH = "M32 0 C32 40 6 55 6 100 S58 155 58 200 S6 255 6 300 S58 355 58 400 S6 455 6 500 S58 555 58 600 S6 655 6 700 S58 755 58 800 S6 855 6 900 S32 955 32 1000";
const subscribe = () => () => {};

export interface SvgFollowScrollProps {
  children: ReactNode;
  className?: string;
  path?: string;
}

/** The content controls the height; the path follows its scroll progress, in both directions. */
export function SvgFollowScroll({ children, className = "", path = DEFAULT_PATH }: SvgFollowScrollProps) {
  const ref = useRef<HTMLDivElement>(null);
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 75%"] });
  return <div ref={ref} className={`${styles.timeline} ${className}`}>
    <svg className={styles.route} viewBox="0 0 64 1000" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">
      <path d={path} className={styles.track} vectorEffect="non-scaling-stroke" />
      {hydrated && !reduced
        ? <motion.path d={path} className={styles.progress} vectorEffect="non-scaling-stroke" style={{ pathLength: scrollYProgress }} />
        : <path d={path} className={styles.progress} vectorEffect="non-scaling-stroke" />}
    </svg>
    {children}
  </div>;
}

/** Backwards-compatible named demo export, adapted to the studio. */
export function Skiper19() {
  return <section className={styles.demo}><p>SCROLL TO FOLLOW THE PATH</p><h1>Every good idea<br/>has a journey.</h1><SvgFollowScroll className={styles.demoTimeline}>{["Listen", "Shape", "Build", "Launch", "Care"].map((step, i) => <article key={step}><span>0{i + 1}</span><h2>{step}</h2><p>One step closer to something useful.</p></article>)}</SvgFollowScroll></section>;
}
