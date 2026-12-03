"use client";

import React, { useRef, useSyncExternalStore, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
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
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end 80%"] });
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

// The sweeping loops follow the supplied reference's first, most expressive strokes.
const SCRIBBLE = "M876.605 394.131C788.982 335.917 696.198 358.139 691.836 416.303C685.453 501.424 853.722 498.43 941.95 409.714C1016.1 335.156 1008.64 186.907 906.167 142.846C807.014 100.212 712.699 198.494 789.049 245.127C889.053 306.207 986.062 116.979 840.548 43.3233C743.932 -5.58141 678.027 57.1682 672.279 112.188C666.53 167.208 712.538 172.943 736.353 163.088C760.167 153.234 764.14 120.924 746.651 93.3868C717.461 47.4252 638.894 77.8642 601.018 116.979C568.164 150.908 557 201.079 576.467 246.924C593.342 286.664 630.24 310.55 671.68 302.614C756.114 286.446 729.747 206.546 681.86 186.442C630.54 164.898 492 209.318 495.026 287.644C496.837 334.494 518.402 366.466 582.455 367.287C680.013 368.538 771.538 299.456 898.634 292.434C1007.02 286.446 1192.67 309.384 1242.36 382.258C1266.99 418.39 1273.65 443.108 1247.75 474.477C1217.32 511.33 1149.4 511.259 1096.84 466.093C1044.29 420.928 1029.14 380.576 1033.97 324.172C1038.31 273.428 1069.55 228.986 1117.2 216.384C1152.2 207.128 1188.29 213.629 1194.45 245.127C1201.49 281.062 1132.22 280.104 1100.44 272.673C1065.32 264.464 1044.22 234.837 1032.77 201.413C1019.29 162.061 1029.71 131.126 1056.44 100.965C1086.19 67.4032 1143.96 54.5526 1175.78 86.1513C1207.02 117.17 1186.81 143.379 1156.22 166.691C1112.57 199.959 1052.57 186.238 999.784 155.164C957.312 130.164 899.171 63.7054 931.284 26.3214C952.068 2.12513 996.288 3.87363 1007.22 43.58C1018.15 83.2749 1003.56 122.644 975.969 163.376C948.377 204.107 907.272 255.122 913.558 321.045C919.727 385.734 990.968 497.068 1063.84 503.35C1111.46 507.456 1166.79 511.984 1175.68 464.527C1191.52 379.956 1101.26 334.985 1030.29 377.017";

/** Large poster stroke, starting partly drawn and finishing early while this chapter enters view. */
export function ScrollScribble() {
  const ref = useRef<HTMLElement>(null);
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const length = useTransform(scrollYProgress, [0, .65], [.5, 1]);
  return <section ref={ref} className={styles.scribble} aria-labelledby="scribble-title">
    <div className={styles.scribbleCopy}><p>THE PATH IS NEVER A STRAIGHT LINE · 01</p><h2 id="scribble-title">From an idea<br/><em>to something real.</em></h2><p>We listen, shape, build and learn together — one clear step at a time.</p><a href="#the-journey">Follow the five phases <span aria-hidden="true">↓</span></a></div>
    <svg className={styles.scribbleArt} viewBox="450 -25 835 565" fill="none" aria-hidden="true" focusable="false"><path d={SCRIBBLE} className={styles.scribbleTrack}/>{hydrated && !reduced ? <motion.path d={SCRIBBLE} className={styles.scribbleStroke} style={{ pathLength: length }}/> : <path d={SCRIBBLE} className={styles.scribbleStroke}/>}</svg>
  </section>;
}

/** A generous looping stroke around each phase, driven by that card's own viewport progress. */
export function PhaseLoop({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end center"] });
  const length = useTransform(scrollYProgress, [0, 1], [.4, 1]);
  const loop = "M4 200 C-8 160 -8 10 15 5 C155 -5 365 8 620 5 C820 5 1050 -40 1025 28 C1008 70 954 36 975 -5 C996 -40 1035 18 1005 120 C1003 210 1015 340 995 395 C830 405 600 388 390 395 C170 402 -30 425 -18 378 C-10 348 30 355 24 388";
  return <div ref={ref} className={styles.phaseLoop}>
    <svg className={styles.loopArt} viewBox="0 0 1000 400" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">
      <path d={loop} className={styles.loopTrack} vectorEffect="non-scaling-stroke"/>
      {hydrated && !reduced ? <motion.path d={loop} className={styles.loopStroke} vectorEffect="non-scaling-stroke" style={{ pathLength: length }}/> : <path d={loop} className={styles.loopStroke} vectorEffect="non-scaling-stroke"/>}
    </svg>
    <div className={styles.loopContent}>{children}</div>
  </div>;
}
