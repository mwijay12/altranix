"use client";

import { ManagedImage } from "@/components/ManagedMedia";

import React, { useRef, useState, type PointerEvent } from "react";
import { DURATION, EASE_EXPO, SPRING_SNAPPY, STAGGER } from "@/lib/motion";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { ArrowDown, ArrowRight, CheckCircle2, Globe2, Smartphone, Layers3 } from "lucide-react";
import { SERVICES, TECH_STACK } from "@/data/altraware";
import { useApp } from "@/components/Providers";
import { CapabilityReveal } from "@/components/ui/scroll-choreography";
import { CurrencySelector } from "@/components/CurrencySelector";
import { CtaBand } from "@/components/CtaBand";
import { ScrollStatement } from "@/components/ScrollStatement";
import PixelHeatHero from "@/components/ui/kiln-pixel-heat-hero";
import { MaskedLineReveal, HairlineDraw, EditorialFrame, StaggerGroup, StaggerItem } from "@/components/ui/kinetic-primitives";
import { DiaText } from "@/components/ui/dia-text";
import styles from "./services.module.css";

import { cn } from "@/lib/utils";


function ServiceHeroArt() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-12, 12]);
  const rotate = useTransform(scrollYProgress, [0, 1], [-4, 5]);
  return <div ref={ref} className={styles.heroArt} aria-hidden="true"><motion.svg style={reduced ? undefined : { y, rotate }} viewBox="0 0 220 220" fill="none"><rect x="25" y="35" width="135" height="110" rx="12"/><rect x="120" y="80" width="70" height="110" rx="12"/><path d="M25 65h135M40 50h4m8 0h4m8 0h4M132 108h46M132 121h34M145 177h20"/></motion.svg></div>;
}

function TechCard({ item }: { item: (typeof TECH_STACK)[number] }) {
  const ref = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const gleam = useTransform(scrollYProgress, [0, .35, .5, .65, 1], [0, .15, .8, .15, 0]);
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || reduced || !light.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    light.current.style.setProperty("--mx", `${event.clientX - box.left}px`);
    light.current.style.setProperty("--my", `${event.clientY - box.top}px`);
  };
  return <motion.div ref={ref} className={styles.techCard} onPointerMove={move} whileTap={reduced ? undefined : { scale: .98 }}>
    <span ref={light} className={styles.techSpotlight} aria-hidden="true" />
    <motion.span className={styles.techGleam} aria-hidden="true" style={{ opacity: reduced ? 0 : gleam }} />
    <div className={styles.techContent}>
      <p className="text-base font-semibold text-white">{item.name}</p>
      <p className="mt-2 text-base leading-relaxed text-white/70">{item.desc}</p>
      <p className="font-mono-tech mt-4 text-[13px] uppercase tracking-wider text-[#f59e0b]">{item.meta}</p>
    </div>
  </motion.div>;
}

export default function ServicesPage() {
  const { formatPrice } = useApp();
  const reduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>(SERVICES[0].id);
  const icons = [Globe2, Smartphone, Layers3];
  const activeCraft =
    SERVICES.find((s) => s.id === selectedId) ?? SERVICES[0];

  return (
    <div className={styles.page}>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border-hairline)]">
        
        
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            What we build · Tunachojenga
          </p>
          <h1 className="font-serif-display mt-3 max-w-4xl text-5xl leading-[1.04] tracking-tight text-[var(--ink-primary)] sm:text-6xl">
            <span className="block"><DiaText text="Websites, apps." /></span><span className="block"><DiaText className="italic text-[var(--accent-terracotta)]" text="And systems that work." delay={0.12} /></span>
          </h1>
          <StaggerGroup delay={0.11}><StaggerItem distance={14}>
            <p className="mt-5 max-w-2xl text-lg text-[var(--ink-secondary)]">
              From high-impact business sites to platforms that run your entire
              operation. Select each craft below to preview deliverables, speed
              targets, and starting investment.
            </p>
            <CurrencySelector />
            <a href="#service-selector" className={styles.heroLink}>Explore our services <ArrowDown size={16}/></a>
          </StaggerItem></StaggerGroup>
          <ServiceHeroArt />
        </div>
      </section>

      <ScrollStatement eyebrow="THE ALTRAWARE APPROACH" number="01" lines={["Built with purpose.", "Made for people.", "Ready to grow."]} description="From the first sketch to launch, we make technology feel clear, useful and distinctly yours." />

      {/* Interactive Craft Selector */}
      <section id="service-selector" className="scroll-mt-20 border-b border-[var(--border-hairline)] bg-[var(--bg-muted)]/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            WHAT WE BUILD
          </p>
          <h2 className="font-serif-display mt-2 text-3xl text-[var(--ink-primary)] sm:text-4xl">
            Find what fits your project.
          </h2><p className={styles.sectionHint}>Select a service to see an overview. Prices are starting points; scope and timelines are agreed for each project.</p>

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Craft Tabs */}
            <div className="space-y-3 lg:col-span-5">
              {SERVICES.map((svc, index) => {
                const Icon = icons[index];
                const active = svc.id === activeCraft.id;
                return (
                  <motion.button
                    key={svc.id}
                    type="button"
                    onClick={() => setSelectedId(svc.id)}
                    aria-pressed={active}
                    aria-controls="service-overview"
                    whileTap={reduced ? undefined : { scale: 0.985 }}
                    className={cn(
                      "relative isolate w-full rounded-2xl border p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-terracotta)]",
                      active
                        ? "border-transparent text-white"
                        : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent-terracotta)]"
                    )}
                  >
                    {active && <motion.span layoutId={reduced ? undefined : "active-craft-card"} className={styles.activeBackdrop} transition={reduced ? { duration: 0 } : SPRING_SNAPPY} aria-hidden="true"/>}
                    <div className={styles.craftContent}>
                    <div className="flex items-center justify-between">
                      <span className={styles.cardIndex}><Icon size={19} aria-hidden="true"/>
                      <span
                        className={cn(
                          "font-mono-tech text-sm font-semibold",
                          active
                            ? "text-[#f59e0b]"
                            : "text-[var(--accent-terracotta)]"
                        )}
                      >
                        {svc.number}
                      </span></span>
                      <span
                        className={cn(
                          "font-mono-tech text-sm tabular-nums",
                          active ? "text-white/75" : "text-[var(--ink-secondary)]"
                        )}
                      >
                        From {formatPrice(svc.startingPriceTzs)}
                      </span>
                    </div>
                    <h3 className="font-serif-display mt-2 text-2xl">
                      {svc.title}
                    </h3>
                    <p
                      className={cn(
                        "mt-1 text-base",
                        active ? "text-white/80" : "text-[var(--ink-secondary)]"
                      )}
                    >
                      {svc.subtitle}
                    </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Active Craft Detail */}
            <div id="service-overview" className={`${styles.overview} rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7 sm:p-9 lg:col-span-7`}>
              <p className={styles.selection} aria-live="polite">Showing: {activeCraft.title}</p>
              <AnimatePresence mode="wait" initial={false}>
              <motion.div key={activeCraft.id} initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? { opacity: 1 } : { opacity: 0, y: -8, transition: { duration: DURATION.fast } }} transition={reduced ? { duration: 0 } : { duration: DURATION.ui, ease: EASE_EXPO }}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {activeCraft.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono-tech rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1 text-[13px] font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="font-mono-tech text-base font-bold tabular-nums text-[var(--accent-terracotta)]">
                  Starting from {formatPrice(activeCraft.startingPriceTzs)}
                </span>
              </div>

              <h3 className="font-serif-display mt-5 text-4xl text-[var(--ink-primary)]">
                {activeCraft.title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-[var(--ink-secondary)]">
                {activeCraft.description}
              </p>

              <StaggerGroup stagger={STAGGER.tight} className="mt-7 grid gap-4 sm:grid-cols-3">
                {activeCraft.pillars.map((pillar) => (
                  <StaggerItem key={pillar.title}>
                    <HairlineDraw /><div className="pt-4">
                    <p className="font-mono-tech text-[13px] font-semibold text-[var(--accent-terracotta)]">
                      {pillar.metric}
                    </p>
                    <h4 className="mt-1.5 text-base font-semibold text-[var(--ink-primary)]">
                      {pillar.title}
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {pillar.detail}
                    </p>
                  </div></StaggerItem>
                ))}
              </StaggerGroup>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={`#${activeCraft.id}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#000000] px-5 py-2.5 text-sm font-semibold text-white dark:bg-[var(--accent-fill-on-white)]"
                >
                  <span>Jump to {activeCraft.title}</span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </a>
                <Link
                  href={`/contact?package=${encodeURIComponent(activeCraft.id)}`}
                  className={styles.briefLink}
                >Discuss {activeCraft.title} <ArrowRight size={15}/></Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] px-5 py-2.5 text-sm font-semibold text-[var(--ink-primary)]"
                >
                  <span>Estimate project cost</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Sections */}
      <section className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
        {SERVICES.map((svc) => (
          <CapabilityReveal
            key={svc.id}
            id={svc.id}
            className={`${styles.detailSection} mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20`}
          >
            <div className="grid items-start gap-10 lg:grid-cols-12">
              <div className="self-start lg:sticky lg:top-28 lg:col-span-6">
                <span className="font-mono-tech text-sm font-semibold text-[var(--accent-terracotta)]">
                  {svc.number} · {svc.timeline}
                </span>
                <h2 className="font-serif-display mt-2 text-4xl text-[var(--ink-primary)] sm:text-5xl">
                  {svc.title}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[var(--ink-secondary)]">
                  {svc.description}
                </p>

                <div className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3">
                  <span className="text-sm uppercase tracking-wider text-[var(--ink-secondary)]">
                    Starting from
                  </span>
                  <span className="font-mono-tech text-lg font-bold tabular-nums text-[var(--ink-primary)]">
                    {formatPrice(svc.startingPriceTzs)}
                  </span>
                </div>

                <p className={styles.detailLabel}>WHAT WE CAN INCLUDE</p>
                <StaggerGroup as="ul" className="mt-4 space-y-4">
                  {svc.pillars.map((pillar) => (
                    <StaggerItem as="li" key={pillar.title}
                      className="flex items-start gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                    >
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-emerald)]" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-semibold text-[var(--ink-primary)]">
                            {pillar.title}
                          </span>
                          <span className="font-mono-tech rounded-full bg-[var(--bg-muted)] px-2 py-0.5 text-[12px] text-[var(--accent-terracotta)]">
                            {pillar.metric}
                          </span>
                        </div>
                        <p className="mt-1 text-base text-[var(--ink-secondary)]">
                          {pillar.detail}
                        </p>
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerGroup>
                <Link href={`/contact?package=${encodeURIComponent(svc.id)}`} className={styles.detailCta}>Start a {svc.title.toLowerCase()} brief <ArrowRight size={16}/></Link>
              </div>

              <div className={`${styles.detailImages} grid gap-5 sm:grid-cols-2 lg:col-span-6`}>
                {svc.images.map((img, imageIndex) => (
                  <div
                    key={img.caption}
                    className={`${styles.imageCard} overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5`}
                  >
                    <EditorialFrame parallax className="aspect-[4/3] bg-[var(--bg-muted)]">
                      <ManagedImage placementId={`service-${svc.id}-${imageIndex + 1}`}
                        src={img.src}
                        alt={img.caption} loading="lazy" decoding="async"
                        className={styles.image}
                      />
                    </EditorialFrame>
                    <p className="px-2 py-2 text-sm font-medium text-[var(--ink-secondary)]">
                      {img.caption}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </CapabilityReveal>
        ))}
      </section>

      {/* Global stack. Local sense. */}
      <section className="relative overflow-hidden bg-[#060709] text-[#F7F5F0]">

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[#f59e0b]">
                Craft — Modern Engineering
              </p>
              <h2 className="font-serif-display mt-3 text-4xl sm:text-5xl">
                <MaskedLineReveal lines={["Built for the way", "you work."]} />
              </h2>
              <p className="mt-4 text-base leading-relaxed text-white/75">
                We choose dependable tools for each project, with attention to
                the devices, connections and payment methods your customers use.
              </p>
              <HairlineDraw className="mt-6" style={{ background: "rgba(232,74,39,.45)" }} />
            </div>

            <StaggerGroup stagger={STAGGER.tight} className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {TECH_STACK.map((item) => <StaggerItem key={item.name}><TechCard item={item}/></StaggerItem>)}
            </StaggerGroup>
          </div>
        </div>
      </section>

      <PixelHeatHero
        eyebrow="ALTRAWARE · FROM IDEA TO PRODUCT"
        title="Good ideas deserve to glow."
        description="Bring us the challenge. Together we can shape a website, app or system that works for the people who need it."
        primaryCta={{ label: "Start a project", href: "/contact" }}
        secondaryCta={{ label: "See our work", href: "/impact" }}
      />
      <CtaBand
        eyebrow="Honest advice"
        title="Not sure which craft fits?"
        subtitle="Tell us the problem — we'll recommend the honest solution, even if it's smaller than you expected."
      />
    </div>
  );
}
