"use client";

import React, { useEffect, useRef } from "react";
import styles from "./TechStickers.module.css";

/** Decorative illustrations support the adjacent, readable story copy. */
export function TechStickers() {
  const sectionRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const cards = sectionRef.current?.querySelectorAll<HTMLElement>("[data-tech-card]");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).dataset.revealed = "true";
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    cards?.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);
  return <section ref={sectionRef} className={styles.section} aria-labelledby="tech-stickers-title">
    <div className={styles.heading}>
      <div><p>THE DETAILS THAT MATTER · 02</p><h2 id="tech-stickers-title">Small details.<br/><em>Real-world impact.</em></h2></div>
      <p>Technology should fit the way people work. Here are a few of the ideas we bring into the build.</p>
    </div>
    <div className={styles.cards}>
      <article data-tech-card className={`${styles.card} ${styles.mobile}`}>
        <div className={styles.art} aria-hidden="true"><svg viewBox="0 0 240 180" fill="none"><g className={styles.stickerPhone}><rect x="73" y="15" width="94" height="150" rx="20" fill="#f8f2e8" stroke="#151819" strokeWidth="4"/><rect x="81" y="29" width="78" height="113" rx="9" fill="#e85a32"/><path d="M109 22h22M109 152h22" stroke="#151819" strokeWidth="4" strokeLinecap="round"/><path d="M99 77l12 12 29-30" stroke="#fff8ed" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/></g><path className={styles.rays} d="M43 53l-14-8M42 83H23M49 116l-15 9M197 53l14-8M198 83h19M191 116l15 9" stroke="#f8f2e8" strokeWidth="4" strokeLinecap="round"/><circle cx="191" cy="32" r="7" fill="#ffc38b"/></svg></div>
        <div className={styles.cardText}><span>01 / MOBILE FIRST</span><h3>Made for the phone.</h3><p>Clear interfaces for the screens people use every day.</p></div>
      </article>
      <article data-tech-card className={`${styles.card} ${styles.offline}`}>
        <div className={styles.art} aria-hidden="true"><svg viewBox="0 0 240 180" fill="none"><g className={styles.stickerCloud}><path d="M69 123h100c20 0 33-13 33-30s-13-30-31-30c-7-25-28-40-51-40-26 0-48 19-53 45-17 1-29 12-29 27 0 16 13 28 31 28Z" fill="#f8f2e8" stroke="#151819" strokeWidth="4" strokeLinejoin="round"/><path d="M88 86c7-12 20-19 32-19s25 7 32 19M99 98c5-7 12-10 21-10s16 3 21 10" stroke="#e85a32" strokeWidth="5" strokeLinecap="round"/><circle cx="120" cy="110" r="4" fill="#e85a32"/></g><path d="M61 148h118" stroke="#ffc38b" strokeWidth="3" strokeLinecap="round" strokeDasharray="3 8"/><circle cx="61" cy="148" r="5" fill="#f8f2e8"/><circle cx="179" cy="148" r="5" fill="#f8f2e8"/></svg></div>
        <div className={styles.cardText}><span>02 / CONNECTIVITY</span><h3>Built for the context.</h3><p>Offline-friendly workflows where your project needs them.</p></div>
      </article>
      <article data-tech-card className={`${styles.card} ${styles.system}`}>
        <div className={styles.art} aria-hidden="true"><svg viewBox="0 0 240 180" fill="none"><g className={styles.stickerChip}><rect x="70" y="40" width="100" height="100" rx="18" fill="#f8f2e8" stroke="#151819" strokeWidth="4"/><rect x="88" y="58" width="64" height="64" rx="10" fill="#e85a32"/><path d="M105 90l10 10 21-23" stroke="#fff8ed" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/><path d="M91 40V23M120 40V23M149 40V23M91 157v-17M120 157v-17M149 157v-17M70 61H53M70 90H53M70 119H53M187 61h-17M187 90h-17M187 119h-17" stroke="#f8f2e8" strokeWidth="5" strokeLinecap="round"/></g><path d="M35 30l5 9 10 2-8 6 1 10-8-5-9 5 2-10-8-6 10-2 5-9Z" fill="#ffc38b"/></svg></div>
        <div className={styles.cardText}><span>03 / THOUGHTFUL SYSTEMS</span><h3>Useful by design.</h3><p>Practical tools shaped around real teams and their work.</p></div>
      </article>
    </div>
  </section>;
}
