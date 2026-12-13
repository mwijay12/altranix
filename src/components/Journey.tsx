"use client";

import { ManagedImage, useMediaUrl } from "@/components/ManagedMedia";

import React, { Fragment, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { STAGGER } from "@/lib/motion";
import { motion, useAnimation, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { WebGLSeam } from "./WebGLSeam";
import { startJourney } from "@/lib/journey";
import { journeyProgress } from "@/lib/home-visit";
import { JourneyHeader } from "./JourneyHeader";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { ThemeControl } from "./ThemeControl";
import { MobileMenu } from "./MobileMenu";
import styles from "./Journey.module.css";
import Aurora from "./ui/aurora/Aurora";
import { WelcomeDrawEffect } from "./ui/apple-hello-effect";
import AnimatedText from "./ui/animated-text";

const INTRO_LINES = ["ideas made", "for real", "life."];
const auroraMedia = "(min-width: 761px) and (prefers-reduced-motion: no-preference)";
const subscribeAurora = (callback: () => void) => {
  const media = window.matchMedia(auroraMedia);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
};
const AURORA_COLORS = ["#8f301b", "#ed7546", "#f4b87a"];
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

export function Journey({ returning }: { returning: boolean | null }) {
  const journeyImage = useMediaUrl("home-journey", "/images/dar-studio-journey.webp");
  const mobileHero = useRef<HTMLElement>(null);
  const mobilePortal = useRef<HTMLElement>(null);
  const hydrated = useSyncExternalStore(() => () => {}, () => true, () => false);
  const reducedMotion = useReducedMotion();
  const heroVisible = useInView(mobileHero, { amount: .1 });
  const portalVisible = useInView(mobilePortal, { amount: .22, once: true });
  const { scrollYProgress: mobileProgress } = useScroll({ target: mobileHero, offset: ["start start", "end start"] });
  const { scrollYProgress: portalProgress } = useScroll({ target: mobilePortal, offset: ["start end", "end start"] });
  const smooth = useSpring(mobileProgress, { stiffness: 90, damping: 24, mass: .6 });
  const tiltX = useTransform(smooth, [0, 1], [-8, 10]);
  const tiltY = useTransform(smooth, [0, 1], [-6, 6]);
  const shapeScale = useTransform(smooth, [0, 1], [.96, 1.04]);
  const artworkY = useTransform(smooth, [0, 1], [0, -35]);
  const wordY = useTransform(smooth, [0, 1], [0, -95]);
  const wordScale = useTransform(smooth, [0, 1], [1, 1.06]);
  const shineX = useTransform(smooth, [0, 1], [-120, 120]);
  const glowY = useTransform(portalProgress, [0, 1], [28, -35]);
  const glowScale = useTransform(portalProgress, [0, 1], [.92, 1.08]);
  const arcY = useTransform(portalProgress, [0, 1], [45, -38]);
  const arcScale = useTransform(portalProgress, [0, 1], [.9, 1.08]);
  const portalDepth = useTransform(portalProgress, [.65, 1], [1, .94]);
  const portalSink = useTransform(portalProgress, [.65, 1], [0, 25]);
  const portalScrim = useTransform(portalProgress, [.65, 1], [0, .45]);
  const flash = useAnimation();
  const reveal = hydrated && !portalVisible;
  const expo = [0.16, 1, 0.3, 1] as const;
  const journey = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const header = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const portalCopy = useRef<HTMLDivElement>(null);
  const note = useRef<HTMLDivElement>(null);
  const auroraEnabled = useSyncExternalStore(subscribeAurora, () => window.matchMedia(auroraMedia).matches, () => false);
  const [introVisible, setIntroVisible] = useState(true);
  const [portalTextActive, setPortalTextActive] = useState(false);
  const { scrollYProgress: introProgress } = useScroll({ target: journey, offset: ["start start", "end end"] });
  const actualProgress = useTransform(introProgress, value => journeyProgress(value, returning === true));
  const auroraOpacity = useTransform(actualProgress, [0, .22, .39, .43], [.9, .9, .18, 0]);
  useMotionValueEvent(actualProgress, "change", latest => {
    setIntroVisible(latest < .43);
    setPortalTextActive(latest >= .86);
  });

  useEffect(() => {
    if (
      returning === null ||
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
      if (!media.matches) stop = startJourney(parts, HERO_WORD, journeyImage, returning);
    };
    sync();
    media.addEventListener("change", sync);
    return () => { media.removeEventListener("change", sync); stop?.(); };
  }, [journeyImage, returning]);

  return (
    <div id="top">
    {/* Lightweight mobile chapters preserve the desktop story without a WebGL context. */}
    <div className={styles.mobileStory}>
      {returning === false && <section className={styles.mobileIntro} aria-label="Welcome to Altraware">
        <div className={styles.mobileIntroWords}><WelcomeDrawEffect /></div>
        <a href="#mobile-brand-story" className={styles.mobileScrollHint}>Scroll to explore <span aria-hidden="true">↓</span></a>
      </section>}
      <section ref={mobileHero} id="mobile-brand-story" className={styles.mobileBrandStory} aria-label="Altraware story">
        <div className={styles.mobileArtwork}>
          <motion.div className={styles.shapePerspective} style={reducedMotion ? undefined : { y: artworkY, rotateX: tiltX, rotateY: tiltY, scale: shapeScale }}>
            <motion.div animate={!reducedMotion && heroVisible ? { y: [0, -6, 0] } : { y: 0 }} transition={{ duration: 5.6, repeat: !reducedMotion && heroVisible ? Infinity : 0, ease: "easeInOut" }}>
              <motion.button type="button" className={styles.shapeButton} aria-label="Touch the Altraware artwork" whileTap={reducedMotion ? undefined : { scale: .95 }} transition={{ type: "spring", stiffness: 300, damping: 24 }} onTap={() => { if (!reducedMotion) void flash.start({ opacity: [0, .75, 0], x: [-90, 110], transition: { duration: .55, ease: "easeOut" } }); }}>
                <svg viewBox="0 0 400 340" fill="none" aria-hidden="true"><defs><linearGradient id="mobile-story-pillow" x1="40" y1="20" x2="360" y2="320" gradientUnits="userSpaceOnUse"><stop stopColor="#ffd47e"/><stop offset=".55" stopColor="#ffa539"/><stop offset="1" stopColor="#e85a28"/></linearGradient><clipPath id="mobile-pillow-clip"><path d="M48 41C132 73 244 74 353 35C325 108 321 215 359 297C265 267 138 267 38 308C73 216 77 118 48 41Z"/></clipPath><linearGradient id="mobile-shine"><stop stopColor="white" stopOpacity="0"/><stop offset=".5" stopColor="white" stopOpacity=".6"/><stop offset="1" stopColor="white" stopOpacity="0"/></linearGradient></defs><path d="M48 41C132 73 244 74 353 35C325 108 321 215 359 297C265 267 138 267 38 308C73 216 77 118 48 41Z" fill="url(#mobile-story-pillow)" stroke="#ffbd68" strokeWidth="3"/><g clipPath="url(#mobile-pillow-clip)"><motion.path d="M-20 340L130 -30H210L60 340Z" fill="url(#mobile-shine)" style={reducedMotion ? { opacity: .15 } : { x: shineX, opacity: .35 }}/><motion.path d="M-20 340L130 -30H210L60 340Z" fill="url(#mobile-shine)" initial={false} animate={!reducedMotion && heroVisible ? { opacity: [0, 0, .32, 0], x: [-90, -90, 90, 90] } : { opacity: 0 }} transition={{ duration: 5.6, repeat: !reducedMotion && heroVisible ? Infinity : 0, ease: "easeInOut" }}/><motion.path d="M-20 340L130 -30H210L60 340Z" fill="url(#mobile-shine)" initial={{opacity:0}} animate={flash}/></g></svg>
              </motion.button>
            </motion.div>
          </motion.div>
          <motion.span aria-hidden="true" style={reducedMotion ? undefined : { y: wordY, scale: wordScale }}>altraware</motion.span>
        </div>
        <WebGLSeam />
        <p className={styles.mobileStoryLine}>Dar es Salaam · 6.7924° S — Websites, mobile apps &amp; business systems.<br/><span>Scroll to explore <motion.span aria-hidden="true" animate={!reducedMotion && heroVisible ? { y: [0, 5, 0] } : { y: 0 }} transition={{ duration: 2, repeat: !reducedMotion && heroVisible ? Infinity : 0, ease: "easeInOut" }}>↓</motion.span></span></p>
      </section>
      <section ref={mobilePortal} className={styles.mobilePortal} aria-label="Your vision, brought to life">
        <motion.div className={styles.mobilePortalRecede} style={reducedMotion ? undefined : { scale: portalDepth, y: portalSink }}>
        <div className={styles.mobilePortalGlow} aria-hidden="true"><motion.div className={styles.mobileGlowVertical} style={reducedMotion ? undefined : { y: glowY, scale: glowScale }}/><motion.span className={styles.mobileGlowArc} style={reducedMotion ? undefined : { y: arcY, scale: arcScale }}/></div>
        <div className={styles.mobilePortalContent}><h1>{["your vision,", "brought to life."].map((line, i) => <span className={styles.mobileLineMask} key={line}><motion.span initial={false} animate={reveal ? { y: reducedMotion ? 0 : "105%", opacity: 0 } : { y: "0%", opacity: 1 }} transition={{ duration: reducedMotion ? .2 : .65, delay: reveal ? 0 : i * .07, ease: expo }}><AnimatedText text={line} active={portalVisible} delay={i * STAGGER.base}/></motion.span></span>)}</h1>
          <div className={styles.mobilePortalNotes}>{[{ label: "01 · DAR ES SALAAM", body: "Rooted in Dar es Salaam. Thoughtfully designed for the people who use them." }, { label: "02 · ENGINEERING", body: "From websites to Faida POS, we build tools to support your everyday work." }].map((item, i) => <div key={item.label}><motion.b initial={false} animate={reveal ? { opacity: 0, y: reducedMotion ? 0 : 10 } : { opacity: 1, y: 0 }} transition={{ duration: .35, delay: reveal ? 0 : .8 + i * .08, ease: expo }}>{item.label}</motion.b><motion.p initial={false} animate={reveal ? { opacity: 0, y: reducedMotion ? 0 : 16 } : { opacity: 1, y: 0 }} transition={{ duration: .4, delay: reveal ? 0 : .86 + i * .08, ease: expo }}>{item.body}</motion.p></div>)}</div>
          <motion.div initial={false} animate={reveal ? { opacity: 0, y: reducedMotion ? 0 : 12 } : { opacity: 1, y: 0 }} transition={reducedMotion ? { duration: .2 } : { type: "spring", stiffness: 220, damping: 23, delay: reveal ? 0 : 1.08 }}><Link href="/contact" className={styles.mobilePortalCta}>Start project <ArrowUpRight size={16}/></Link></motion.div></div>
        <motion.div className={styles.mobilePortalScrim} aria-hidden="true" style={reducedMotion ? { opacity: 0 } : { opacity: portalScrim }}/></motion.div>
      </section>
    </div>
    <section className={styles.staticHero} aria-label="Altraware Technology">
      <div className={styles.staticTop}><Link href="/#top" className={styles.staticBrand}><ManagedImage placementId="brand-logo" src="/altraware-logo.png" alt="" width="34" height="25"/><span>altraware<span>.</span></span></Link><nav className={styles.staticNav} aria-label="Primary navigation"><Link href="/about">About</Link><Link href="/services">Services</Link><Link href="/platforms">Platforms</Link><Link href="/impact">Our work</Link><Link href="/pricing">Pricing</Link><Link href="/process">Process</Link><Link href="/contact">Contact</Link></nav><ThemeControl/><MobileMenu pathname="/" extended/></div>
      <div className={styles.staticBody}><p className={styles.staticEyebrow}>DAR ES SALAAM · TANZANIA</p><h1>Ideas made<br/><span>for real life.</span></h1><p>Websites, apps and business systems shaped around the people who use them.</p><div className={styles.staticActions}><Link href="/contact">Start a project <ArrowUpRight size={17}/></Link><a href="#app">Explore the studio <ArrowDown size={17}/></a></div></div>
      <div className={styles.staticBottom}><span>01 / IDEAS MADE FOR REAL LIFE</span><span>SCROLL TO EXPLORE ↓</span></div>
      <svg className={styles.staticArt} viewBox="0 0 240 240" fill="none" aria-hidden="true"><circle cx="120" cy="120" r="96"/><circle cx="120" cy="120" r="60"/><path d="M24 120h192M120 24v192M52 52l136 136M188 52L52 188"/><circle cx="120" cy="120" r="9"/></svg>
    </section>
    <JourneyHeader ref={header} />
    <section
      ref={journey}
      className={styles.journey}
      data-returning={returning === true ? "true" : undefined}
      aria-label="Altraware Technology — welcome."
    >
      <div ref={stage} className={styles.stage}>
        <canvas ref={canvas} className={styles.light} aria-hidden="true" />
        <motion.div className={styles.auroraBackdrop} aria-hidden="true" style={{ opacity: auroraOpacity }}>
          {auroraEnabled && introVisible && returning === false && <Aurora colorStops={AURORA_COLORS} amplitude={1} blend={.55} height={.52} speed={.5} scale={.8} glow={.8} brightness={1.15} layers={2} mouseInteraction={false} dpr={1} />}
        </motion.div>
        <div ref={introRef} className={styles.intro} aria-hidden={returning === true} aria-label={`Welcome to Altraware. ${INTRO_LINES.join(" ")}`} role="img">
          <span className={styles.welcomeWord}><WelcomeDrawEffect /></span>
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
          <h2 className={styles.portalTitle}>{PORTAL_COPY.title.map((line, i) => <Fragment key={line}>{i > 0 && <br />}<AnimatedText text={line} active={portalTextActive} delay={i * STAGGER.base}/></Fragment>)}</h2>
          <div className={`${styles.aside} ${styles.right}`}>
            <span className={styles.asideTag}>02 · ENGINEERING</span>
            <p className={styles.asideBody}>{lines(PORTAL_COPY.right)}</p>
          </div>
        </div>
        <div ref={note} className={styles.note}>
          Scroll to explore what we can build together <span>↓</span>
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
