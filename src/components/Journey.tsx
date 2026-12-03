"use client";

import React, { Fragment, useEffect, useRef } from "react";
import { startJourney } from "@/lib/journey";
import { JourneyHeader } from "./JourneyHeader";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { ThemeControl } from "./ThemeControl";
import { MobileMenu } from "./MobileMenu";
import styles from "./Journey.module.css";

const INTRO_LINES = ["mizizi", "ya", "nyumbani"];
const HERO_WORD = "altraware";
const HERO_LINE =
  "Dar es Salaam · 6.7924° S — Websites, mobile apps & business systems.";
const PORTAL_COPY = {
  left: [
    "Rooted in Dar es Salaam.",
    "Thoughtfully designed for",
    "the people who use them.",
  ],
  title: ["your vision,", "brought to life."],
  right: [
    "From websites to Faida POS,",
    "we build tools to support",
    "your everyday work.",
  ],
};

export function Journey() {
  const journey = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const header = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const portalCopy = useRef<HTMLDivElement>(null);
  const note = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      !journey.current ||
      !stage.current ||
      !canvas.current ||
      !header.current ||
      !introRef.current ||
      !hero.current ||
      !portalCopy.current ||
      !note.current
    ) {
      return;
    }

    // Small screens and reduced-motion users get the readable static hero;
    // avoid creating a WebGL context or loading the heavy portal image there.
    const media = matchMedia("(max-width: 760px), (prefers-reduced-motion: reduce)");
    const parts = {
      journey: journey.current,
      stage: stage.current,
      canvas: canvas.current,
      header: header.current,
      intro: introRef.current,
      hero: hero.current,
      portalCopy: portalCopy.current,
      note: note.current,
      lines: [...introRef.current.children] as HTMLElement[],
    };
    let stop: (() => void) | undefined;
    const sync = () => {
      stop?.();
      stop = undefined;
      if (!media.matches) stop = startJourney(parts, HERO_WORD, "/images/dar-studio-journey.webp");
    };
    sync();
    media.addEventListener("change", sync);
    return () => { media.removeEventListener("change", sync); stop?.(); };
  }, []);

  return (
    <div id="top">
    {/* Lightweight mobile chapters preserve the desktop story without a WebGL context. */}
    <div className={styles.mobileStory}>
      <section className={styles.mobileIntro} aria-label="Mizizi ya nyumbani">
        <div className={styles.mobileTop}><Link href="/#top" className={styles.mobileBrand} aria-label="Altraware home"><img src="/altraware-logo.png" alt="" width="34" height="25"/><span>altraware</span></Link><div className={styles.mobileActions}><ThemeControl/><MobileMenu pathname="/" extended/></div></div>
        <p className={styles.mobileIntroWords} aria-hidden="true"><span>mizizi</span><span>ya</span><span>nyumbani</span></p>
        <a href="#mobile-brand-story" className={styles.mobileScrollHint}>Scroll to explore <span aria-hidden="true">↓</span></a>
      </section>
      <section id="mobile-brand-story" className={styles.mobileBrandStory} aria-label="Altraware story">
        <div className={styles.mobileTop}><Link href="/#top" className={styles.mobileBrand} aria-label="Altraware home"><img src="/altraware-logo.png" alt="" width="34" height="25"/><span>altraware</span></Link><div className={styles.mobileActions}><ThemeControl/><MobileMenu pathname="/" extended/></div></div>
        <div className={styles.mobileArtwork} aria-hidden="true"><svg viewBox="0 0 400 340" fill="none"><defs><linearGradient id="mobile-story-pillow" x1="40" y1="20" x2="360" y2="320" gradientUnits="userSpaceOnUse"><stop stopColor="#ffd47e"/><stop offset=".55" stopColor="#ffa539"/><stop offset="1" stopColor="#e85a28"/></linearGradient></defs><path d="M48 41C132 73 244 74 353 35C325 108 321 215 359 297C265 267 138 267 38 308C73 216 77 118 48 41Z" fill="url(#mobile-story-pillow)" stroke="#ffbd68" strokeWidth="3"/></svg><span>altraware</span></div>
        <p className={styles.mobileStoryLine}>Dar es Salaam · Websites, apps &amp; business systems.</p>
      </section>
      <section className={styles.mobilePortal} aria-label="Your vision, brought to life">
        <div className={styles.mobileTop}><Link href="/#top" className={styles.mobileBrand} aria-label="Altraware home"><img src="/altraware-logo.png" alt="" width="34" height="25"/><span>altraware</span></Link><div className={styles.mobileActions}><ThemeControl/><MobileMenu pathname="/" extended/></div></div>
        <div className={styles.mobilePortalGlow} aria-hidden="true"><span/></div>
        <div className={styles.mobilePortalContent}><h1>your vision,<br/>brought to life.</h1><div className={styles.mobilePortalNotes}><p><b>01 · DAR ES SALAAM</b>Rooted in Dar es Salaam. Thoughtfully designed for the people who use them.</p><p><b>02 · ENGINEERING</b>From websites to Faida POS, we build tools to support your everyday work.</p></div><Link href="/contact" className={styles.mobilePortalCta}>Start project <ArrowUpRight size={16}/></Link></div>
      </section>
    </div>
    <section className={styles.staticHero} aria-label="Altraware Technology">
      <div className={styles.staticTop}><Link href="/#top" className={styles.staticBrand}><img src="/altraware-logo.png" alt="" width="34" height="25"/><span>altraware<span>.</span></span></Link><div className={styles.staticNav}><Link href="/services">Services</Link><Link href="/impact">Our work</Link></div><ThemeControl/><MobileMenu pathname="/" extended/></div>
      <div className={styles.staticBody}><p className={styles.staticEyebrow}>DAR ES SALAAM · TANZANIA</p><h1>Rooted at home.<br/><span>Built for your world.</span></h1><p>Websites, apps and business systems shaped around the people who use them.</p><div className={styles.staticActions}><Link href="/contact">Start a project <ArrowUpRight size={17}/></Link><a href="#app">Explore the studio <ArrowDown size={17}/></a></div></div>
      <div className={styles.staticBottom}><span>01 / MIZIZI YA NYUMBANI</span><span>SCROLL TO EXPLORE ↓</span></div>
      <svg className={styles.staticArt} viewBox="0 0 240 240" fill="none" aria-hidden="true"><circle cx="120" cy="120" r="96"/><circle cx="120" cy="120" r="60"/><path d="M24 120h192M120 24v192M52 52l136 136M188 52L52 188"/><circle cx="120" cy="120" r="9"/></svg>
    </section>
    <JourneyHeader ref={header} />
    <section
      ref={journey}
      className={styles.journey}
      aria-label="Altraware Technology — Mizizi ya nyumbani. Ufundi wa dunia."
    >
      <div ref={stage} className={styles.stage}>
        <canvas ref={canvas} className={styles.light} aria-hidden="true" />
        <div ref={introRef} className={styles.intro}>
          {INTRO_LINES.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </div>
        <div ref={hero} className={styles.hero}>
          <h1 className={styles.heroTitle}>{HERO_WORD}</h1>
          <p className={styles.heroLine}>{HERO_LINE}</p>
        </div>
        <div ref={portalCopy} className={styles.portalCopy}>
          <div className={`${styles.aside} ${styles.left}`}>
            <span className={styles.asideTag}>01 · DAR ES SALAAM</span>
            <p className={styles.asideBody}>{lines(PORTAL_COPY.left)}</p>
          </div>
          <h2 className={styles.portalTitle}>{lines(PORTAL_COPY.title)}</h2>
          <div className={`${styles.aside} ${styles.right}`}>
            <span className={styles.asideTag}>02 · ENGINEERING</span>
            <p className={styles.asideBody}>{lines(PORTAL_COPY.right)}</p>
          </div>
        </div>
        <div ref={note} className={styles.note}>
          Scroll to drift into our craft <span>↓</span>
        </div>
      </div>
    </section>
    </div>
  );
}

const lines = (parts: string[]) =>
  parts.map((part, i) => (
    <Fragment key={part}>
      {i > 0 && <br />}
      {part}
    </Fragment>
  ));
