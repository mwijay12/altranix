"use client";

import { ManagedImage, useMediaUrl } from "@/components/ManagedMedia";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Compass, PanelsTopLeft, Code2, Rocket, HeartHandshake } from "lucide-react";
import { PROCESS_PHASES } from "@/data/altraware";
import { SvgFollowScroll } from "@/components/ui/svg-follow-scroll";
import { StaggerGroup, StaggerItem } from "@/components/ui/kinetic-primitives";
import styles from "@/app/process/process.module.css";

const PHASE_ICONS = [Compass, PanelsTopLeft, Code2, Rocket, HeartHandshake];
// Decorative, AI-generated illustrations: no real client or staff imagery is implied.
const PHASE_IMAGES = ["discovery", "design", "engineering", "launch", "support"].map(name => `/images/process-${name}.webp`);
const subscribe = () => () => {};

function PhaseSticker({ active }: { active: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-8, 6]);
  return <motion.div ref={ref} className={styles.phaseSticker} style={reduced ? undefined : { rotate }} aria-hidden="true"><svg viewBox="0 0 160 160" fill="none">
    <circle cx="80" cy="80" r="57"/><circle cx="80" cy="80" r="39" strokeDasharray="3 6"/><path d="M23 80h114M80 23v114"/>
    <motion.path className={styles.phaseTrace} d="M32 108C53 110 56 51 80 80S113 97 131 49" initial={false} animate={{ pathLength: !hydrated || reduced || active ? 1 : 0 }} transition={reduced ? { duration: 0 } : { duration: .85, ease: [.22, 1, .36, 1] }}/><circle cx="80" cy="80" r="5" fill="currentColor"/>
  </svg></motion.div>;
}

export function ProcessJourneyClient() {
  const background = useMediaUrl("process-art", "/images/process-path-art.webp");
  const root = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const reduced = useReducedMotion();
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);

  useEffect(() => {
    const section = root.current;
    if (!section || reduced) return;
    const nodes = Array.from(section.querySelectorAll<HTMLElement>("[data-phase-node]"));
    let frame = 0;
    const update = () => {
      frame = 0;
      const band = window.innerHeight * .6;
      let current = -1;
      for (let i = 0; i < nodes.length; i++) {
        const rect = nodes[i].getBoundingClientRect();
        if (rect.top + rect.height / 2 <= band) current = i;
      }
      setActiveIndex(previous => previous === current ? previous : current);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = new ResizeObserver(schedule);
    observer.observe(section);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", schedule);
    schedule();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); window.removeEventListener("orientationchange", schedule); };
  }, [reduced]);

  return <section ref={root} id="the-journey" style={{ "--process-art": `url(${JSON.stringify(background)})` } as React.CSSProperties} className={`${styles.journey} ${hydrated && !reduced ? styles.journeyAnimated : ""}`}>
    <div className={styles.journeyInner} data-process-journey>
      <div className={styles.intro}><div><p className={styles.eyebrow}>THE ROADMAP · NJIA YETU</p><h2>Five phases.<br/><span>One shared direction.</span></h2></div><p>From an idea to something real: here is what happens at each step, from the first conversation to support after launch. Timelines vary with the project and the agreed scope.</p></div>
      <p className={styles.scrollCue}>SCROLL TO TRACE THE JOURNEY <span aria-hidden="true">↓</span></p>
      <nav aria-label="Jump to a project phase" className={styles.phaseNav}>{PROCESS_PHASES.map((phase, index) => <a key={phase.number} href={`#phase-${phase.number}`} aria-label={`Phase ${phase.number}: ${phase.title}`} aria-current={activeIndex === index ? "step" : undefined}><span>{phase.number}</span><span>{phase.title}</span></a>)}</nav>
      <SvgFollowScroll className={styles.timeline} snake>
        {PROCESS_PHASES.map((phase, index) => {
          const Icon = PHASE_ICONS[index];
          const active = activeIndex === index;
          const reached = activeIndex >= index;
          return <article id={`phase-${phase.number}`} key={phase.number} className={styles.phase} data-side={index % 2 ? "right" : "left"} data-phase-state={active ? "active" : reached ? "passed" : "upcoming"}>
            <div className={styles.phaseIndex}><span className={styles.node} data-phase-node aria-hidden="true"/><span>{phase.number}</span><small>PHASE</small></div>
            <div className={styles.phaseCard} data-snake-card>
              <ManagedImage placementId={`process-${["discovery", "design", "engineering", "launch", "support"][index]}`} className={styles.phaseImage} src={PHASE_IMAGES[index]} alt="" aria-hidden="true" loading="lazy" decoding="async"/>
              <PhaseSticker active={reached}/>
              <div className={styles.phaseContent}>
                <div className={styles.phaseTop}><span>{phase.week} · ESTIMATED</span><Icon size={25} strokeWidth={1.4} aria-hidden="true"/></div><h3>{phase.title}</h3><p className={styles.summary}>{phase.summary}</p><p className={styles.detail}>{phase.detail}</p>
                <div className={styles.outputs}><span>DELIVERABLES</span><StaggerGroup stagger={0.04}>{phase.deliverables.map(d => <StaggerItem key={d}><span>{d}</span></StaggerItem>)}</StaggerGroup></div>
              </div>
            </div>
          </article>;
        })}
      </SvgFollowScroll>
    </div>
  </section>;
}
