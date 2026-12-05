"use client";

import { useEffect, useId, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BriefcaseBusiness, Users, ShieldAlert } from "lucide-react";
import { MaskedLineReveal, StaggerGroup, StaggerItem } from "./kinetic-primitives";
import { STAGGER } from "@/lib/motion";
import styles from "./pro-sign-in-animation.module.css";

const ringSizes = [300, 372, 452, 542, 644, 758, 884, 1000];

/** Demo access screen inspired by the supplied sign-in animation; not authentication. */
export function Component() {
  const portalRef = useRef<HTMLDivElement>(null);
  const gradientId = useId();
  useEffect(() => {
    const portal = portalRef.current;
    if (!portal) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(pointer: fine)");
    let frame = 0, px = 0, py = 0, targetX = 0, targetY = 0;
    const animate = () => {
      px += (targetX - px) * 0.08; py += (targetY - py) * 0.08;
      portal.style.setProperty("--tx", `${px * -14}px`); portal.style.setProperty("--ty", `${py * -10}px`);
      if (Math.abs(targetX - px) + Math.abs(targetY - py) > 0.002) frame = requestAnimationFrame(animate); else frame = 0;
    };
    const onMove = (event: PointerEvent) => {
      if (reduced.matches || !fine.matches) return;
      targetX = (event.clientX / window.innerWidth) * 2 - 1; targetY = (event.clientY / window.innerHeight) * 2 - 1;
      if (!frame) frame = requestAnimationFrame(animate);
    };
    const reset = () => { cancelAnimationFrame(frame); frame = 0; portal.style.removeProperty("--tx"); portal.style.removeProperty("--ty"); };
    window.addEventListener("pointermove", onMove, { passive: true }); reduced.addEventListener("change", reset);
    return () => { window.removeEventListener("pointermove", onMove); reduced.removeEventListener("change", reset); cancelAnimationFrame(frame); };
  }, []);
  return <div ref={portalRef} className={styles.page}>
    <div className={styles.glow} aria-hidden="true"/>
    <svg className={styles.rings} viewBox="0 0 2000 2000" aria-hidden="true"><defs><linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffbb75"/><stop offset=".55" stopColor="#e84a27"/><stop offset="1" stopColor="#71351d"/></linearGradient></defs>{ringSizes.map((radius, index) => <g key={radius}><circle className={styles.base} cx="1000" cy="1000" r={radius}/><circle className={`${styles.arc} ${index % 2 ? styles.reverse : ""}`} cx="1000" cy="1000" r={radius} pathLength="100" stroke={`url(#${gradientId})`} strokeDasharray={`${9 + (index % 3) * 5} ${91 - (index % 3) * 5}`} style={{ animationDuration: `${38 + index * 12}s`, animationDelay: `${-index * 7.3}s` }}/></g>)}</svg>
    <header className={styles.top}><Link href="/#top" className={styles.brand}><span className={styles.logo}><img src="/altraware-logo.png" width="36" height="26" alt=""/></span><strong>altraware<span>.</span></strong></Link><Link href="/#top" className={styles.back}><ArrowLeft size={16}/> Back to site</Link></header>
    <main className={styles.main}><span className={styles.eyebrow}>ALTRAWARE · WORKSPACE PREVIEW</span><h1 aria-label="Good work starts here."><MaskedLineReveal onMount lines={["Good work", <em key="start">starts here.</em>]}/></h1><p className={styles.intro}>A shared space for projects, conversations and the work ahead.</p>
      <div className={styles.notice}><ShieldAlert size={19} aria-hidden="true"/><p><strong>Demo access only.</strong> No login or security is active. Do not enter real client information.</p></div>
      <StaggerGroup className={styles.choices} stagger={STAGGER.base}><StaggerItem><Link href="/admin/workspace" className={styles.choice}><span className={styles.choiceIcon}><BriefcaseBusiness size={20}/></span><span><strong>Studio workspace</strong><small>Explore projects, tasks and documents</small></span><ArrowUpRight size={19}/></Link></StaggerItem><StaggerItem><Link href="/portal" className={styles.choice}><span className={styles.choiceIcon}><Users size={20}/></span><span><strong>Client portal</strong><small>Preview a sample project journey</small></span><ArrowUpRight size={19}/></Link></StaggerItem></StaggerGroup>
      <p className={styles.caption}>No account or password needed for this preview.</p>
    </main><footer className={styles.foot}><span>Dar es Salaam · Tanzania</span><span>Mizizi ya nyumbani. Ufundi wa dunia.</span></footer>
  </div>;
}
export default Component;
