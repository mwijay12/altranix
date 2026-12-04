"use client";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import styles from "./StudioCurtain.module.css";

export function StudioCurtain() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({target: ref, offset:["start end", "start start"]});
  const smooth = useSpring(scrollYProgress, {stiffness:100, damping:28});
  const speed = useSpring(useVelocity(scrollYProgress), {stiffness:80, damping:24});
  const curve = useTransform(() => {
    const y = Math.max(0, Math.min(100, 12 + smooth.get()*115 + Math.max(-8, Math.min(8, speed.get()*2))));
    return `M 0 100 Q 50 ${y} 100 100 L 100 102 L 0 102 Z`;
  });
  return <div ref={ref} className={styles.anchor} aria-hidden="true"><svg viewBox="0 0 100 102" preserveAspectRatio="none" className={styles.curve}><motion.path d={reduced ? "M 0 100 Q 50 35 100 100 L 100 102 L 0 102 Z" : curve}/></svg></div>;
}
