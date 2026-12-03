"use client";

import React, { useEffect, useId, useState } from "react";
import styles from "./amour-sunrise-preloader.module.css";

export interface AmourSunrisePreloaderProps {
  /** Short decorative brand introduction; this does not measure loading progress. */
  durationMs?: number;
  word?: string;
  caption?: string;
  /** Replay continuously for the standalone demo only. */
  loop?: boolean;
}

/** A lightweight Altraware interpretation of the supplied sunrise poster. */
export default function AmourSunrisePreloader({ durationMs = 1900, word = "ALTRAWARE", caption = "MIZIZI YA NYUMBANI", loop = false }: AmourSunrisePreloaderProps) {
  const [visible, setVisible] = useState(false);
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!loop) {
      try { if (sessionStorage.getItem("altraware-intro-seen")) return; sessionStorage.setItem("altraware-intro-seen", "1"); } catch { /* Storage is optional. */ }
    }
    const show = requestAnimationFrame(() => setVisible(true));
    const hide = loop ? undefined : window.setTimeout(() => setVisible(false), Math.max(800, Math.min(durationMs, 3000)));
    return () => { cancelAnimationFrame(show); if (hide !== undefined) clearTimeout(hide); };
  }, [durationMs, loop]);
  if (!visible) return null;
  return <div className={`${styles.intro} ${loop ? styles.loop : ""}`} aria-hidden="true" style={{ "--intro-duration": `${Math.max(800, Math.min(durationMs, 3000))}ms` } as React.CSSProperties}>
    <div className={styles.poster}>
      <svg className={styles.arch} viewBox="0 0 600 260" aria-hidden="true"><defs><path id={`${id}-arch`} d="M50 232 Q300 -100 550 232"/></defs><text><textPath href={`#${id}-arch`} startOffset="50%" textAnchor="middle">{word}</textPath></text></svg>
      <div className={styles.sun}><span className={styles.orbit}/><div className={styles.logoPlate}><img src="/altraware-logo.png" width="90" height="65" alt=""/></div><span className={styles.caption}>{caption}</span></div>
      <div className={styles.topline}>DAR ES SALAAM <span>✳</span> TANZANIA</div>
      <div className={styles.bottomline}>THOUGHTFULLY BUILT <span>✳</span> ALTRAWARE TECHNOLOGY</div>
    </div>
  </div>;
}
