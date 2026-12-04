import { pageSeo } from "@/lib/seo";
import React from "react";
import Link from "next/link";
import { ArrowRight, Compass, PanelsTopLeft, Code2, Rocket, HeartHandshake } from "lucide-react";
import styles from "./process.module.css";
import { PROCESS_PHASES, SITE_INFO } from "@/data/altraware";
import { TextScrollReveal } from "@/components/ui/text-scroll-reveal";
import { ScrollStatement } from "@/components/ScrollStatement";
import { SvgFollowScroll } from "@/components/ui/svg-follow-scroll";

export const metadata = pageSeo("/process", "Our five-phase process", "Discover the Altraware project process, from discovery and scope to launch, care and support.");

const PHASE_ICONS = [Compass, PanelsTopLeft, Code2, Rocket, HeartHandshake];

const GUARANTEES = [
  {
    index: "01",
    title: "Written agreements",
    desc: "Scope, price and timeline in writing — in Kiswahili or English — before any work starts.",
  },
  {
    index: "02",
    title: "Phase-based billing",
    desc: "You approve each phase before the next is billed. No surprise invoices, ever.",
  },
  {
    index: "03",
    title: "Your data is yours",
    desc: "Full handover of code, credentials and exports at launch. No lock-in.",
  },
];

export default function ProcessPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border-hairline)]">
        
        
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            How we work · Njia Yetu
          </p>
          <h1 className="font-serif-display mt-4 max-w-4xl text-5xl leading-[1.02] tracking-tight text-[var(--ink-primary)] sm:text-6xl lg:text-7xl">
            No surprises.{" "}
            <span className="italic text-[var(--accent-terracotta)]">
              Just a clear path.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--ink-secondary)]">
            Every project follows five written phases. You approve each step
            before we bill the next.
          </p>
          <div className={styles.heroActions}><a href="#the-journey">Explore the five phases <ArrowRight size={16}/></a><span>01 — 05 · FROM IDEA TO LAUNCH</span></div>
          <svg className={styles.heroArt} viewBox="0 0 260 260" aria-hidden="true" fill="none"><circle cx="130" cy="130" r="104"/><circle cx="130" cy="130" r="70"/><path d="M26 130h208M130 26v208M58 58l144 144M202 58L58 202"/><circle cx="130" cy="130" r="12"/></svg>
        </div>
      </section>

      {/* A readable journey first; motion progressively enhances it. */}
      <section id="the-journey" className={styles.journey}>
        <div className={styles.journeyInner}>
          <div className={styles.intro}><div><p className={styles.eyebrow}>THE ROADMAP · NJIA YETU</p><h2>Five phases.<br/><span>One shared direction.</span></h2></div><p>From an idea to something real: here is what happens at each step, from the first conversation to support after launch. Timelines vary with the project and the agreed scope.</p></div>
          <p className={styles.scrollCue}>SCROLL TO TRACE THE JOURNEY <span aria-hidden="true">↓</span></p>
          <nav aria-label="Jump to a project phase" className={styles.phaseNav}>{PROCESS_PHASES.map(phase => <a key={phase.number} href={`#phase-${phase.number}`} aria-label={`Phase ${phase.number}: ${phase.title}`}><span>{phase.number}</span><span>{phase.title}</span></a>)}</nav>
          <SvgFollowScroll className={styles.timeline} snake>
            {PROCESS_PHASES.map((phase, index) => {
              const Icon = PHASE_ICONS[index];
              return <article id={`phase-${phase.number}`} key={phase.number} className={styles.phase}>
                <div className={styles.phaseIndex}><span className={styles.node}/><span>{phase.number}</span><small>PHASE</small></div>
                <div className={styles.phaseCard} data-snake-card><svg className={styles.phaseSticker} viewBox="0 0 160 160" fill="none" aria-hidden="true"><circle cx="80" cy="80" r="57"/><circle cx="80" cy="80" r="39" strokeDasharray="3 6"/><path d="M23 80h114M80 23v114"/><path className={styles.phaseTrace} d="M32 108C53 110 56 51 80 80S113 97 131 49"/><circle cx="80" cy="80" r="5" fill="currentColor"/></svg><div className={styles.phaseTop}><span>{phase.week} · ESTIMATED</span><Icon size={25} strokeWidth={1.4} aria-hidden="true"/></div><h3>{phase.title}</h3><p className={styles.summary}>{phase.summary}</p><p className={styles.detail}>{phase.detail}</p><div className={styles.outputs}><span>DELIVERABLES</span><div>{phase.deliverables.map(d => <span key={d}>{d}</span>)}</div></div></div>
              </article>;
            })}
          </SvgFollowScroll>
        </div>
      </section>

      <ScrollStatement eyebrow="FROM IDEA TO IMPACT" number="02" lines={["A good idea.", "A clear plan.", "A better outcome."]} description="Every phase has a purpose, a set of deliverables and a moment for you to review what comes next." />

      {/* Delivery, seen live */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-muted)]/35">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            Delivery, seen live
          </p>
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <figure className="m-0">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-[var(--bg-muted)]">
                <img
                  src={SITE_INFO.analyticsImage}
                  alt="Analytics that owners read" loading="lazy" decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-3 text-base text-[var(--ink-secondary)]">
                Analytics that owners read
              </figcaption>
            </figure>
            <figure className="m-0">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-[var(--bg-muted)]">
                <img
                  src={SITE_INFO.rememberImage}
                  alt="Be the Website They Remember" loading="lazy" decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-3 text-base text-[var(--ink-secondary)]">
                Be the Website They Remember
              </figcaption>
            </figure>
          </div>

          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {GUARANTEES.map((g) => (
              <article
                key={g.title}
                className="border-t border-[var(--border-hairline)] pt-5"
              >
                <span className="font-mono-tech text-sm text-[var(--accent-terracotta)]">
                  {g.index}
                </span>
                <h3 className="mt-2 text-lg font-medium text-[var(--ink-primary)]">
                  {g.title}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-[var(--ink-secondary)]">
                  {g.desc}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className={styles.finalSection}>
        <svg className={styles.finalArt} viewBox="0 0 800 400" fill="none" aria-hidden="true"><path className={styles.finalPath} d="M-20 310C140 310 106 92 270 92S397 297 532 297 642 80 820 80"/><circle cx="270" cy="92" r="8"/><circle cx="532" cy="297" r="8"/><path d="M240 92h60M270 62v60M502 297h60M532 267v60"/></svg>
        <div className={`${styles.finalContent} mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 lg:px-8 lg:py-24`}>
          <p className={styles.finalEyebrow}>YOUR NEXT CHAPTER · 01 / 05</p>
          <TextScrollReveal as="h2" text="Ready to walk the path with us?" preset="slide" className="!max-w-none !px-0 !py-0"/>
          <p className="mx-auto mt-4 max-w-xl text-base text-[var(--ink-secondary)]">
            Phase one costs you a conversation. Everything after that is
            written down.
          </p>
          <div className="mt-8">
            <Link
              href="/contact"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#e84a27] px-7 py-3.5 text-base font-medium text-white transition-colors hover:bg-[#c93a1b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e84a27]"
            >
              <span>Begin phase 01 — Discovery</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
