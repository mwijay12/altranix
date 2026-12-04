"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import Link from "next/link";
import {
  cubicBezier, motion, useMotionValue, useMotionValueEvent, useReducedMotion,
  useTransform, type MotionValue,
} from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./aperture-scroll-hero.module.css";

const OPEN_BY = 0.6;
const OPEN_EASE = cubicBezier(0.76, 0, 0.24, 1);
const RING_SIZES = ["size-16", "size-32", "size-56", "size-96", "size-[40rem]"];
interface Inset { top: number; right: number; bottom: number; left: number; radius: number }

function useAperture(stageRef: RefObject<HTMLElement | null>, slotRef: RefObject<HTMLElement | null>, openness: MotionValue<number>): MotionValue<string> {
  const slot = useMotionValue<Inset | null>(null);
  useEffect(() => {
    const stage = stageRef.current;
    const hole = slotRef.current;
    if (!stage || !hole) return;
    let mounted = true;
    let frame = 0;
    const measure = () => {
      const box = stage.getBoundingClientRect();
      const rect = hole.getBoundingClientRect();
      slot.set({ top: rect.top - box.top, right: box.right - rect.right, bottom: box.bottom - rect.bottom, left: rect.left - box.left, radius: Math.min(parseFloat(getComputedStyle(hole).borderTopLeftRadius) || 0, rect.height / 2) });
    };
    measure();
    const scheduleMeasure = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(stage);
    observer.observe(hole);
    window.addEventListener("resize", scheduleMeasure);
    window.addEventListener("orientationchange", scheduleMeasure);
    document.fonts?.ready.then(() => { if (mounted) scheduleMeasure(); });
    return () => { mounted = false; cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener("resize", scheduleMeasure); window.removeEventListener("orientationchange", scheduleMeasure); };
  }, [stageRef, slotRef, slot]);
  return useTransform(() => {
    const inset = slot.get();
    if (!inset) return "inset(50%)";
    const closed = 1 - openness.get();
    return `inset(${inset.top * closed}px ${inset.right * closed}px ${inset.bottom * closed}px ${inset.left * closed}px round ${inset.radius * closed}px)`;
  });
}

export interface ApertureCta { label: string; href: string }
export interface ApertureScrollProps {
  titleStart: string;
  titleEnd: string;
  description: string;
  primaryCta: ApertureCta;
  secondaryCta?: ApertureCta;
  scrollScreens?: number;
  className?: string;
}

function Actions({ primary, secondary }: { primary: ApertureCta; secondary?: ApertureCta }) {
  return <div className="flex flex-wrap justify-center gap-3">
    <Link href={primary.href} className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#e84a27] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#bc3519] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">{primary.label}<ArrowUpRight size={16} aria-hidden="true"/></Link>
    {secondary && <Link href={secondary.href} className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full border border-white/45 bg-black/20 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">{secondary.label}<ArrowUpRight size={16} aria-hidden="true"/></Link>}
  </div>;
}

/** Scroll-opening editorial section; reduced motion and no-JS get a complete static fallback. */
export function ApertureScroll({ titleStart, titleEnd, description, primaryCta, secondaryCta, scrollScreens = 3, className }: ApertureScrollProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  // Drive the sticky opening from measured geometry rather than a browser
  // ScrollTimeline: mobile Safari's dynamic viewport and partial support can
  // otherwise skip the short opening. Passive listeners never block scrolling.
  const scrollYProgress = useMotionValue(0);
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage || reduceMotion) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const runway = Math.max(1, rect.height - stage.offsetHeight);
      scrollYProgress.set(Math.max(0, Math.min(1, -rect.top / runway)));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = new ResizeObserver(schedule);
    observer.observe(section); observer.observe(stage);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", schedule);
    schedule();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); window.removeEventListener("orientationchange", schedule); };
  }, [reduceMotion, scrollYProgress]);
  const fullyOpen = useMotionValue(1);
  const progress = reduceMotion ? fullyOpen : scrollYProgress;
  const openness = useTransform(progress, [0, OPEN_BY], [0, 1], { ease: OPEN_EASE });
  const clipPath = useAperture(stageRef, slotRef, openness);
  const startX = useTransform(openness, [0, 1], ["0vw", "-40vw"]);
  const endX = useTransform(openness, [0, 1], ["0vw", "40vw"]);
  const startY = useTransform(openness, [0, 1], ["0svh", "-22svh"]);
  const endY = useTransform(openness, [0, 1], ["0svh", "22svh"]);
  const titleOpacity = useTransform(openness, [0, 0.7], [1, 0]);
  const contentOpacity = useTransform(progress, [0, 0.5, 0.75, 1], [0, 0, 1, 1]);
  const contentY = useTransform(progress, [0, 0.5, 0.75, 1], [24, 24, 0, 0]);
  const [isRevealed, setIsRevealed] = useState(() => contentOpacity.get() > 0.5);
  useMotionValueEvent(contentOpacity, "change", (value) => setIsRevealed(value > 0.5));
  const height = Math.max(1.5, Math.min(5, scrollScreens));
  return <section ref={sectionRef} aria-label={`${titleStart} ${titleEnd}`} style={{ "--aperture-height": `${height * 100}svh`, "--aperture-height-fallback": `${height * 100}vh` } as CSSProperties} className={cn("aperture-section relative bg-[var(--bg-canvas)]", styles.runway, className)}>
    {/* Reduced-motion and no-JavaScript fallback. */}
    <div data-aperture-stage className="aperture-fallback relative hidden overflow-clip bg-[#151516] px-6 py-24 text-center text-white motion-reduce:block">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_15%,rgba(232,74,39,0.35),transparent_60%)]" />
      <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-6"><p className="font-mono-tech text-xs tracking-[.16em] text-[#ffb68d]">ALTRAWARE · OUR APPROACH</p><h2 className="text-5xl leading-[1.04] tracking-[-.05em] sm:text-6xl">{titleStart}<br/><span className="text-[#ff9b70]">{titleEnd}</span></h2><p className="max-w-lg text-base leading-relaxed text-white/80">{description}</p><Actions primary={primaryCta} secondary={secondaryCta}/></div>
    </div>
    <div data-aperture-stage ref={stageRef} className={cn("aperture-stage sticky top-0 flex items-center justify-center overflow-clip px-5 motion-reduce:hidden", styles.stage)}>
      <h2 className="relative z-10 flex flex-col items-center justify-center gap-4 text-center text-[clamp(2.8rem,5.4vw,6.3rem)] md:flex-row leading-none font-semibold tracking-[-.055em] text-[var(--ink-primary)] lg:gap-6">
        <motion.span style={{ x: mobile ? 0 : startX, y: mobile ? startY : 0, opacity: titleOpacity }}>{titleStart}</motion.span><span ref={slotRef} aria-hidden="true" className="h-16 w-40 shrink-0 rounded-full md:h-20 md:w-32 md:rounded-2xl lg:h-28 lg:w-44"/><motion.span style={{ x: mobile ? 0 : endX, y: mobile ? endY : 0, opacity: titleOpacity }}>{titleEnd}</motion.span>
      </h2>
      <motion.div style={{ clipPath, WebkitClipPath: clipPath }} className="absolute inset-0">
        <div className="relative flex h-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,#a6381b_0%,#3c201b_37%,#111416_82%)] px-5 text-center text-white">
          <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">{RING_SIZES.map(size => <span key={size} className={cn("absolute rounded-full border border-[#ffb88e]/25", size)} />)}<span className="size-3 rounded-full bg-[#ffb38b] shadow-lg"/></div>
          <motion.div inert={!isRevealed} style={{ opacity: contentOpacity, y: contentY }} className="relative flex max-w-2xl flex-col items-center gap-6">
            <p aria-hidden="true" className="text-6xl leading-none tracking-[-.05em] lg:text-8xl">{titleStart} <span className="text-[#ffab83]">{titleEnd}</span></p>
            <p className="max-w-lg text-lg leading-relaxed text-white/85">{description}</p><Actions primary={primaryCta} secondary={secondaryCta}/>
          </motion.div>
        </div>
      </motion.div>
      <motion.p style={{ opacity: titleOpacity }} className="absolute bottom-8 inline-flex items-center gap-2 text-xs text-[var(--ink-secondary)]"><ArrowDown size={15} aria-hidden="true"/> Scroll to open</motion.p>
    </div>
    <noscript><style>{`.aperture-section{height:auto!important}.aperture-fallback{display:block!important}.aperture-stage{display:none!important}`}</style></noscript>
  </section>;
}
export default ApertureScroll;
