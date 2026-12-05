"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import styles from "./svg-follow-scroll.module.css";
import { processSnakePath } from "./process-snake";

/** A narrow, looping route for long editorial timelines. Coordinates are normalized to the viewBox. */
const SNAKE_PATH = "M12 0 C30 10 87 0 95 35 C104 75 100 125 82 145 C65 164 13 145 5 175 C-4 205 2 260 18 275 C35 290 89 275 96 305 C104 335 98 390 82 405 C65 420 12 405 5 435 C-3 465 2 520 18 535 C35 550 89 535 96 565 C104 595 98 650 82 665 C65 680 12 665 5 695 C-3 725 2 780 18 795 C35 810 89 795 96 825 C104 855 98 915 82 935 C65 955 25 950 12 1000";
const DEFAULT_PATH = "M32 0 C32 40 6 55 6 100 S58 155 58 200 S6 255 6 300 S58 355 58 400 S6 455 6 500 S58 555 58 600 S6 655 6 700 S58 755 58 800 S6 855 6 900 S32 955 32 1000";
const subscribe = () => () => {};

export interface SvgFollowScrollProps {
  children: ReactNode;
  className?: string;
  path?: string;
  snake?: boolean;
}

type SnakeGeometry = { path: string; width: number; height: number };

/** Build one continuous route from the actual card positions, including at mobile widths. */
function measureSnake(container: HTMLElement): SnakeGeometry | null {
  const box = container.getBoundingClientRect();
  const cards = Array.from(container.querySelectorAll<HTMLElement>("[data-snake-card]"));
  if (!box.width || !box.height || !cards.length) return null;
  const rects = cards.map(card => {
    const rect = card.getBoundingClientRect();
    return { left: rect.left - box.left, right: rect.right - box.left, top: rect.top - box.top, bottom: rect.bottom - box.top };
  });
  const path = processSnakePath(box.width, box.height, rects);
  return path ? {path, width: box.width, height: box.height} : null;
}

/** The content controls the height; the path follows scroll progress in both directions. */
export function SvgFollowScroll({ children, className = "", path, snake = false }: SvgFollowScrollProps) {
  const ref = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [geometry, setGeometry] = useState<SnakeGeometry | null>(null);
  const [pathLength, setPathLength] = useState(0);
  const [pathSamples, setPathSamples] = useState<Array<{ y: number; distance: number }>>([]);
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const reduced = useReducedMotion();
  // For the snake, the beam ends at the same 60%-viewport reading line
  // used to activate milestones; the simple decorative route keeps its timing.
  const { scrollYProgress } = useScroll({ target: ref, offset: snake ? ["start 60%", "end 60%"] : ["start end", "end 75%"] });
  const dashOffset = useTransform(scrollYProgress, value => {
    if (!geometry || pathSamples.length < 2) return pathLength * (1 - value);
    const targetY = value * geometry.height;
    let low = 0, high = pathSamples.length - 1;
    while (low < high) { const mid = (low + high) >> 1; if (pathSamples[mid].y < targetY) low = mid + 1; else high = mid; }
    const current = pathSamples[low], previous = pathSamples[Math.max(0, low - 1)];
    const span = current.y - previous.y;
    const mix = span > 0 ? Math.max(0, Math.min(1, (targetY - previous.y) / span)) : 0;
    const distance = previous.distance + (current.distance - previous.distance) * mix;
    return Math.max(0, pathLength - distance);
  });
  const spineScale = scrollYProgress;
  useEffect(() => {
    const container = ref.current;
    if (!snake || !container) return;
    const measure = () => setGeometry(measureSnake(container));
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    container.querySelectorAll("[data-snake-card]").forEach(card => observer.observe(card));
    measure();
    return () => observer.disconnect();
  }, [snake]);
  useEffect(() => {
    if (!snake || !geometry || !pathRef.current) return;
    // A single dash in real, unscaled SVG coordinates prevents repeated orange segments.
    const length = pathRef.current.getTotalLength();
    const samples = Array.from({ length: 161 }, (_, index) => {
      const distance = length * index / 160;
      return { y: pathRef.current!.getPointAtLength(distance).y, distance };
    });
    const frame = requestAnimationFrame(() => { setPathLength(length); setPathSamples(samples); });
    return () => cancelAnimationFrame(frame);
  }, [geometry, snake]);
  const routePath = path ?? (snake ? geometry?.path ?? SNAKE_PATH : DEFAULT_PATH);
  return <div ref={ref} className={`${styles.timeline} ${className}`}>
    <svg className={`${styles.route} ${snake ? styles.snakeRoute : ""}`} viewBox={snake && geometry ? `0 0 ${geometry.width} ${geometry.height}` : snake ? "0 0 100 1000" : "0 0 64 1000"} preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">
      <path ref={pathRef} d={routePath} className={styles.track} vectorEffect={snake && geometry ? undefined : "non-scaling-stroke"} />
      {snake && geometry && hydrated && !reduced && pathLength > 0
        ? <motion.path d={routePath} className={styles.progress} style={{ strokeDasharray: `${pathLength} ${pathLength * 2}`, strokeDashoffset: dashOffset }} />
        : !snake && hydrated && !reduced
          ? <motion.path d={routePath} className={styles.progress} vectorEffect="non-scaling-stroke" style={{ pathLength: scrollYProgress }} />
          : <path d={routePath} className={styles.progress} vectorEffect={snake && geometry ? undefined : "non-scaling-stroke"} />}
    </svg>
    {snake && <div className={styles.spine} aria-hidden="true"><motion.div className={styles.spineBeam} style={hydrated && !reduced ? { scaleY: spineScale } : { scaleY: 1 }}/></div>}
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
