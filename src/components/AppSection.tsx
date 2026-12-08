"use client";

import { ManagedImage, useMediaMap, useMediaUrl } from "@/components/ManagedMedia";

import React, { useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { HairlineDraw, MaskedLineReveal, StaggerGroup, StaggerItem } from "./ui/kinetic-primitives";
import { DURATION, EASE_OUT, STAGGER, VIEWPORT_ONCE } from "@/lib/motion";
import { ArrowRight, ArrowUpRight, Moon, Sun } from "lucide-react";
import { Rhythm } from "./Rhythm";
import { FilmGrain, BlueprintGrid } from "./TechTextures";
import { MobileMenu } from "./MobileMenu";
import { WordDrum, type DrumItem } from "./ui/word-drum";
import { AnimatedMetric } from "./AnimatedMetric";
import { TechStickers } from "./TechStickers";
import { useApp } from "./Providers";
import { CurrencySelector } from "./CurrencySelector";
import { PROJECTS, SITE_INFO } from "@/data/altraware";
import styles from "./AppSection.module.css";

const CORE_PILLARS = [
  {
    index: "01",
    title: "Fast Websites",
    body: "Clear, responsive websites and portals designed to help people find what they need.",
    href: "/services#websites",
    cta: "",
    priceTzs: 350000,
  },
  {
    index: "02",
    title: "Offline-first Apps",
    body: "Mobile and web apps for everyday operations, with offline capability where the project needs it.",
    href: "/services#apps",
    cta: "",
    priceTzs: 800000,
  },
  {
    index: "03",
    title: "Faida POS & CareTrack",
    body: "Retail and care tools for everyday operations and the people behind them.",
    href: "/platforms",
    cta: "Explore the platforms →",
  },
  {
    index: "04",
    title: "Fixed Scope & Ownership",
    body: "A clear scope, practical handover and a team you can talk to in Kiswahili or English.",
    href: "/process",
    cta: "See 5-phase process →",
  },
];

const DRUM_TITLES: Record<string, { title: string; caption: string }> = {
  "faida-pos": {
    title: "Faida POS",
    caption: "Business system · Retail sales and stock",
  },
  "uaut-connect": {
    title: "UAUT Connect",
    caption: "Education · Kigamboni university admissions portal",
  },
  caretrack: {
    title: "CareTrack",
    caption: "Care & clinics · A platform for care teams",
  },
  "nike-tz": {
    title: "Nike TZ",
    caption: "E-commerce · Footwear shopping experience",
  },
  "aymi-africa": {
    title: "AYMI Africa Hub",
    caption: "Non-profit · 2026 · Pan-African youth movement",
  },
  "volta-rentals": {
    title: "Volta Rentals",
    caption: "Fleet Platform · Dar to Arusha trip estimator",
  },
  "bongo-foodie": {
    title: "Bongo Foodie",
    caption: "Food-tech · Swahili gastronomy & Chef AI",
  },
  audenic: {
    title: "Audenic Labs",
    caption: "Audio Store · Hand-tuned Dar sound hardware",
  },
  "shule-altra": {
    title: "ShuleAltra",
    caption: "NECTA School · ClickPesa fees & Beem SMS",
  },
  "mwijay-portfolio": {
    title: "Mwijay AI",
    caption: "Architecture · Lead systems engineer portfolio",
  },
};

export function AppSection() {
  const { currency, toggleCurrency, theme, toggleTheme, formatPrice } = useApp();
  const media = useMediaMap();
  const workArtwork = useMediaUrl("home-work", "/images/work-studio-art.webp");
  const mainRef = useRef<HTMLElement>(null);
  const drumTrackRef = useRef<HTMLDivElement>(null);
  const workRef = useRef<HTMLElement>(null);
  const storyRef = useRef<HTMLElement>(null);
  const typingRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress: workProgress } = useScroll({ target: workRef, offset: ["start end", "end start"] });
  const workY = useTransform(workProgress, [0, 1], ["-3%", "3%"]);
  const { scrollYProgress: storyProgress } = useScroll({ target: storyRef, offset: ["start end", "end start"] });
  const storyScale = useTransform(storyProgress, [0, 1], [.96, 1.03]);
  useEffect(() => {
    const track = drumTrackRef.current;
    if (track) track.dataset.scrollReady = "true";
    const nodes = mainRef.current?.querySelectorAll<HTMLElement | SVGElement>("[data-motion]");
    if (!nodes || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.toggleAttribute("data-in-view", entry.isIntersecting));
    }, { threshold: 0.1 });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const node = typingRef.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        node.dataset.typing = "true";
        observer.disconnect();
      }
    }, { threshold: 0.25 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const featuredIds = ["faida-pos", "uaut-connect", "aymi-africa", "caretrack"];
  const drumItems: DrumItem[] = featuredIds.flatMap(id => PROJECTS.filter(p => p.id === id)).map(
    (p) => ({
      src: (p.id === "caretrack" && p.secondaryImage ? media[`project-${p.id}-secondary`] : media[`project-${p.id}`]) || (p.id === "caretrack" ? p.secondaryImage ?? p.image : p.image),
      alt: `${p.title} — ${p.client}`,
      title: DRUM_TITLES[p.id].title,
      caption: DRUM_TITLES[p.id].caption,
      href: p.liveUrl,
    })
  );

  return (
    <main ref={mainRef} id="app" tabIndex={-1} className={styles.main}>
      <FilmGrain opacity={0.035} />
      <BlueprintGrid />

      {/* Persistent sticky studio bar */}
      <div className={styles.stickyBar}>
        <div className={styles.stickyInner}>
          <Link href="#top" className={styles.stickyBrand}>
            <span className={styles.stickyLogoPlate}>
              <ManagedImage placementId="brand-logo"
                src="/altraware-logo.png"
                alt="Altraware"
                width={32}
                height={23}
              />
            </span>
            <span>altraware</span>
          </Link>

          <nav className={styles.stickyNav} aria-label="Studio navigation">
            <Link href="/about">About</Link>
            <Link href="/services">Services</Link>
            <Link href="/platforms">Platforms</Link>
            <Link href="/impact">Impact</Link>
            <Link href="/pricing">Pricing</Link>
            <Link href="/process">Process</Link>
            <Link href="/contact">Contact</Link>
          </nav>

          <div className={styles.stickyActions}>
            <button
              type="button"
              onClick={toggleCurrency}
              aria-label="Toggle Currency TZS or USD"
              className={styles.pillControl}
            >
              {currency}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light or dark theme"
              className={styles.pillControl}
            >
              {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
            </button>
            <MobileMenu pathname="/" />
            <Link href="/contact" className={styles.stickyCta}>
              <span>Start project</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      <div className={styles.inner}>
        <div className={styles.container}>
          <div className={styles.labelRow}>
            <div className={styles.label}>
              The Altraware studio · Dar es Salaam · 6.7924° S
            </div>
            <div className={styles.studioTools}>
              <span className={styles.studioMeta}>{SITE_INFO.hours}</span>

            </div>
          </div>
        </div>

        <Rhythm className={styles.rhythm} />

        <div className={styles.container}>
          {/* 1. Studio Core & 4 Pillars */}
          <div className={styles.grid}>
            <div>
              <h2 className={styles.title} aria-label="ufundi wa dunia. built for Tanzania.">
                <span className={styles.desktopTitle}><MaskedLineReveal stagger={STAGGER.base} lines={["ufundi wa dunia.", "built for Tanzania."]} /></span>
                <span ref={typingRef} className={styles.mobileTyping} aria-hidden="true"><span>ufundi wa dunia.</span><span>built for Tanzania.</span></span>
              </h2>
              <p className={styles.leadSub}>
                From the first conversation to the finished product, we turn everyday challenges into useful digital tools.
              </p>
            </div>
            <div id="features" className={styles.featuresWrap}>
              <CurrencySelector />
              <StaggerGroup className={styles.features} stagger={STAGGER.base}>
              {CORE_PILLARS.map((item) => (
                <StaggerItem key={item.title}><article className={styles.featureArticle}>
                  <HairlineDraw />
                  <span className={styles.featureIndex}>{item.index}</span>
                  <h3 className={styles.featureTitle}>{item.title}</h3>
                  <p className={styles.featureText}>{item.body}</p>
                  <Link href={item.href} className={`${styles.featureLink} tabular-nums`}>
                    {"priceTzs" in item && item.priceTzs ? `From ${formatPrice(item.priceTzs)} →` : item.cta}
                  </Link>
                </article></StaggerItem>
              ))}
              </StaggerGroup>
            </div>
          </div>

          <section ref={storyRef} className={styles.story} aria-labelledby="story-title">
            <div className={styles.storyIntro}>
              <p className={styles.storyKicker}>01 / FROM IDEA TO EVERYDAY</p>
              <h2 id="story-title" aria-label="Built around real life."><MaskedLineReveal lines={["Built around", <em key="life">real life.</em>]} /></h2>
              <p>Good software starts with understanding the work, the people and the places it needs to serve.</p>
              <Link href="/process" className={styles.storyLink}>Our approach <ArrowUpRight size={17}/></Link>
            </div>
            <div className={styles.storyDiagram} data-motion>
              <motion.svg viewBox="0 0 520 360" fill="none" aria-hidden="true" className={styles.storySvg} style={reduced ? undefined : { scale: storyScale }}>
                <g className={styles.storyRings}><circle cx="260" cy="180" r="132"/><circle cx="260" cy="180" r="93"/><circle cx="260" cy="180" r="54"/>
                <path d="M28 180H492M260 15V345M95 74L425 286M425 74L95 286"/></g>
                <circle cx="260" cy="180" r="12" className={styles.storyDot}/><circle cx="128" cy="180" r="5" className={styles.storyDot}/><circle cx="353" cy="180" r="5" className={styles.storyDot}/>
              </motion.svg>
              <div className={styles.storyBadge}><span>THE IDEA</span><strong>→</strong><span>THE PEOPLE</span><strong>→</strong><span>THE PRODUCT</span></div>
            </div>
            <div className={styles.storyStepsWrap}>
            <HairlineDraw />
            <StaggerGroup className={styles.storySteps} stagger={STAGGER.base}>
              <StaggerItem><span>01</span><h3>Listen first.</h3><p>We learn what matters to your team and the people you serve.</p></StaggerItem>
              <StaggerItem><span>02</span><h3>Make it clear.</h3><p>Together we shape a practical scope and a thoughtful experience.</p></StaggerItem>
              <StaggerItem><span>03</span><h3>Build for use.</h3><p>We develop, test and hand over a product ready for its next chapter.</p></StaggerItem>
            </StaggerGroup>
            </div>
          </section>

          <TechStickers />

          {/* 2. Interactive 3D WordDrum: Live Altraware Demo Sites */}
          <section ref={workRef} className={styles.drumSection}>
            <motion.div className={styles.workArtwork} aria-hidden="true" style={{ ...(reduced ? {} : { y: workY, scale: 1.1 }), "--work-art": `url(${JSON.stringify(workArtwork)})` } as React.CSSProperties} />
            <div className={styles.drumHeader}>
              <div className={styles.workCopy}>
                <p className={styles.workEyebrow}><span className={styles.liveDot} aria-hidden="true" />Kazi zetu · Live demo sites</p>
                <h2 className={styles.bandTitle} aria-label="Work made for real life."><MaskedLineReveal lines={["Work made for real life."]} /></h2>
                <div className={styles.workActions}>
                  <Link href="/platforms" className={styles.workPrimary}>Explore Faida POS &amp; CareTrack <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true"/></Link>
                  <Link href="/impact" className={styles.workSecondary}>See all our work <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true"/></Link>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div ref={drumTrackRef} className={styles.drumRunway}>
          <div className={styles.drumSticky}>
            <WordDrum key={drumItems.map(item => item.src).join("|")} items={drumItems} spacing={20} releaseAtEdges scrollTrackRef={drumTrackRef} />
          </div>
        </div>

        <div className={styles.container}>

          {/* 3. Concise Closing Proof & Pricing Gateway */}
          <section className={styles.closingBand}>
            <div>
              <p className={styles.eyebrow}>• Kazi pamoja · Work with us</p>
              <h2 className={styles.quote}><MaskedLineReveal lines={["A good idea deserves a clear plan."]} /></h2>
              <p className={styles.featureText}>Tell us what you need. We’ll discuss the scope, the next steps and a written quote together.</p>
            </div>

            <div className={styles.metricsCol}>
              <div className={styles.metricGrid}>
                <svg className={styles.metricProgress} viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true"><path className={styles.metricTrack} d="M1 6H299" pathLength="100"/><DrawnMetricLine/><circle cx="1" cy="6" r="3"/><circle cx="150" cy="6" r="3"/><circle cx="299" cy="6" r="3"/></svg>
                <div>
                  <MetricMark number="01" index={0} />
                  <AnimatedMetric value={5} mode="phases" currency={currency} className={styles.metricNum} />
                  <p className={styles.metricLabel}>Clear delivery phases</p>
                </div>
                <div>
                  <MetricMark number="02" index={1} />
                  <span className={styles.metricNum}>SW / EN</span>
                  <p className={styles.metricLabel}>Kiswahili &amp; English</p>
                </div>
                <div>
                  <MetricMark number="03" index={2} />
                  <AnimatedMetric value={350000} mode="price" currency={currency} className={styles.metricNum} />
                  <p className={styles.metricLabel}>Websites from</p>
                </div>
              </div>

              <div className={styles.ctaRow}>
                <Link href="/pricing" className={styles.primaryBtn}>
                  <span>Pricing &amp; estimator</span>
                  <ArrowUpRight size={14} />
                </Link>
                <Link href="/contact" className={styles.projectBtn}>
                  Start a project
                </Link>
                <a
                  href={SITE_INFO.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.secondaryBtn}
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

const subscribe = () => () => {};
function DrawnMetricLine() {
  const reduced = useReducedMotion();
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  return <motion.path key={hydrated && !reduced ? "animated" : "static"} className={styles.metricStroke} d="M1 6H299" initial={hydrated && !reduced ? { pathLength: 0 } : false} whileInView={{ pathLength: 1 }} viewport={VIEWPORT_ONCE} transition={{ duration: reduced ? 0 : DURATION.draw, ease: EASE_OUT }} />;
}
function MetricMark({ number, index }: { number: string; index: number }) {
  const reduced = useReducedMotion();
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  return <svg className={styles.metricMark} viewBox="0 0 44 44" aria-hidden="true"><circle className={styles.metricRingBase} cx="22" cy="22" r="18"/><g transform="rotate(-90 22 22)"><motion.circle key={hydrated && !reduced ? "animated" : "static"} className={styles.metricRing} cx="22" cy="22" r="18" initial={hydrated && !reduced ? { pathLength: 0 } : false} whileInView={{ pathLength: 1 }} viewport={VIEWPORT_ONCE} transition={{ duration: reduced ? 0 : DURATION.draw, delay: reduced ? 0 : index * .08, ease: EASE_OUT }}/></g><text x="22" y="25" textAnchor="middle">{number}</text></svg>;
}
