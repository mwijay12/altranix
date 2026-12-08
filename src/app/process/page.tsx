
import { ManagedImage } from "@/components/ManagedMedia";
import { pageSeo } from "@/lib/seo";
import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import styles from "./process.module.css";
import { SITE_INFO } from "@/data/altraware";
import { TextScrollReveal } from "@/components/ui/text-scroll-reveal";
import { ScrollStatement } from "@/components/ScrollStatement";
import { ProcessJourneyClient } from "@/components/ProcessJourneyClient";
import { ProcessCompass, ProcessClosingPath } from "@/components/ProcessMotionArt";
import { MaskedLineReveal, EditorialFrame, HairlineDraw, StaggerGroup, StaggerItem } from "@/components/ui/kinetic-primitives";

export const metadata = pageSeo("/process", "Our five-phase process", "Discover the Altraware project process, from discovery and scope to launch, care and support.");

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
      <section className="relative overflow-x-clip border-b border-[var(--border-hairline)]">
        
        
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            How we work · Njia Yetu
          </p>
          <h1 className="font-serif-display mt-4 max-w-4xl text-5xl leading-[1.02] tracking-tight text-[var(--ink-primary)] sm:text-6xl lg:text-7xl">
            <MaskedLineReveal onMount stagger={0.07} lines={["No surprises.", <span key="path" className="italic text-[var(--accent-terracotta)]">Just a clear path.</span>]} />
          </h1>
          <StaggerGroup delay={0.1}><StaggerItem distance={12}><p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--ink-secondary)]">
            Every project follows five written phases. You approve each step
            before we bill the next.
          </p>
          <div className={styles.heroActions}><a href="#the-journey">Explore the five phases <ArrowRight size={16}/></a><span>01 — 05 · FROM IDEA TO LAUNCH</span></div></StaggerItem></StaggerGroup>
          <ProcessCompass />
        </div>
      </section>

      {/* A readable journey first; motion progressively enhances it. */}
      <ProcessJourneyClient />

      <ScrollStatement eyebrow="FROM IDEA TO IMPACT" number="02" lines={["A good idea.", "A clear plan.", "A better outcome."]} description="Every phase has a purpose, a set of deliverables and a moment for you to review what comes next." />

      {/* Delivery, seen live */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-muted)]/35">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            Delivery, seen live
          </p>
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <figure className="m-0">
              <EditorialFrame parallax className="aspect-[16/10] bg-[var(--bg-muted)]">
                <ManagedImage placementId="about-analytics"
                  src={SITE_INFO.analyticsImage}
                  alt="Analytics that owners read" loading="lazy" decoding="async"
                  className="h-full w-full object-cover"
                />
              </EditorialFrame>
              <figcaption className="mt-3 text-base text-[var(--ink-secondary)]">
                Analytics that owners read
              </figcaption>
            </figure>
            <figure className="m-0">
              <EditorialFrame parallax className="aspect-[16/10] bg-[var(--bg-muted)]">
                <img
                  src={SITE_INFO.rememberImage}
                  alt="Be the Website They Remember" loading="lazy" decoding="async"
                  className="h-full w-full object-cover"
                />
              </EditorialFrame>
              <figcaption className="mt-3 text-base text-[var(--ink-secondary)]">
                Be the Website They Remember
              </figcaption>
            </figure>
          </div>

          <StaggerGroup stagger={0.06} className="mt-16 grid gap-10 md:grid-cols-3">
            {GUARANTEES.map((g) => (
              <StaggerItem key={g.title}><HairlineDraw/><article className="pt-5">
                <span className="font-mono-tech text-sm text-[var(--accent-terracotta)]">
                  {g.index}
                </span>
                <h3 className="mt-2 text-lg font-medium text-[var(--ink-primary)]">
                  {g.title}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-[var(--ink-secondary)]">
                  {g.desc}
                </p>
              </article></StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className={styles.finalSection}>
        <ProcessClosingPath />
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
              className={`${styles.finalLink} inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent-fill-on-white)] px-7 py-3.5 text-base font-medium text-white hover:bg-[var(--accent-fill-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e84a27]`}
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
