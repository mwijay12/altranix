"use client";

import { DURATION, EASE_OUT, SPRING_SNAPPY, SPRING_SOFT } from "@/lib/motion";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AnimatedCurrency } from "@/components/AnimatedCurrency";
import { ScrollArt } from "@/components/ScrollArt";
import { MaskedLineReveal, StaggerGroup, StaggerItem } from "@/components/ui/kinetic-primitives";
import { COMPARISON_FAQ } from "./package-copy";
import { TierSettle } from "@/components/ui/scroll-choreography";
import { ScrollHeading } from "@/components/ScrollHeading";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  MessageCircle,
  ArrowRight,
  ShieldCheck,
  Clock,
} from "lucide-react";
import {
  PACKAGES,
  ESTIMATOR_BASES,
  ESTIMATOR_FEATURES,
  SUPPORT_PLANS,
  FAQS,
  SITE_INFO,
} from "@/data/altraware";
import { useApp } from "@/components/Providers";
import { CurrencySelector } from "@/components/CurrencySelector";
import { cn } from "@/lib/utils";
import { calculateEstimate } from "./estimate";
import styles from "./pricing.module.css";

export default function PricingPage() {
  const { currency, formatPrice } = useApp();
  const reducedMotion = useReducedMotion();
  const [pkgTab, setPkgTab] = useState<"websites" | "systems">("websites");

  const estimatorRef = useRef<HTMLElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const [estimatorVisible, setEstimatorVisible] = useState(false);
  const [summaryVisible, setSummaryVisible] = useState(true);
  useEffect(() => {
    const estimator = estimatorRef.current;
    const summary = summaryRef.current;
    if (!estimator || !summary || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === estimator) setEstimatorVisible(entry.isIntersecting);
        if (entry.target === summary) setSummaryVisible(entry.isIntersecting);
      }
    });
    observer.observe(estimator);
    observer.observe(summary);
    return () => observer.disconnect();
  }, []);

  // Instant Estimator State
  const [baseId, setBaseId] = useState("website");
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [includeVat, setIncludeVat] = useState(false);
  const [includeSupport, setIncludeSupport] = useState(false);

  // FAQ State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFeature = (id: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const activeBase =
    ESTIMATOR_BASES.find((b) => b.id === baseId) ?? ESTIMATOR_BASES[0];
  const featuresTotal = selectedFeatures.reduce((sum, id) => {
    const f = ESTIMATOR_FEATURES.find((item) => item.id === id);
    return sum + (f ? f.addTzs : 0);
  }, 0);

  const subtotal = activeBase.baseTzs + featuresTotal;
  const complexity = Math.min(
    10,
    (baseId === "website" ? 2 : baseId === "app" ? 4 : 6) +
      selectedFeatures.length
  );
  const estimate = calculateEstimate(subtotal, includeVat);
  const { contingency, vatHigh, low: minEstimate, high: maxEstimate } = estimate;

  const estimateQuery = encodeURIComponent(
    `I'm interested in a ${activeBase.label.toLowerCase()} project (${formatPrice(minEstimate)} – ${formatPrice(maxEstimate)}). Features: ${
      selectedFeatures.length > 0
        ? selectedFeatures
            .map(
              (id) => ESTIMATOR_FEATURES.find((f) => f.id === id)?.label ?? id
            )
            .join(", ")
        : "standard"
    }${includeVat ? "; VAT estimate included" : "; VAT not included"}${includeSupport ? "; interested in monthly support (quoted separately)" : ""}.`
  );

  const activePackages =
    pkgTab === "websites" ? PACKAGES.websites : PACKAGES.systems;

  return (
    <>
      <div className={styles.page}>
      {/* Compact introduction keeps the comparison close to the top. */}
      <section className={styles.pricingHero}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">Transparent Pricing</p>
          <h1 className="font-serif-display mt-1 text-3xl tracking-tight text-[var(--ink-primary)] sm:text-4xl"><MaskedLineReveal onMount lines={["Tell us your vision.", <span key="line" className="italic text-[var(--accent-terracotta)]">We’ll cost it honestly.</span>]}/></h1>
          <StaggerGroup delay={0.1}><StaggerItem distance={12}><p className="mt-2 text-sm text-[var(--ink-secondary)]">Fixed packages, written quotes and honest estimates. Support is priced separately.</p><div className={styles.heroActions}><a href="#packages">Explore packages <ArrowRight size={16}/></a><a href="#estimator">Build an estimate <ArrowRight size={16}/></a></div></StaggerItem></StaggerGroup><ScrollArt className={styles.heroArt}><svg viewBox="0 0 220 220" fill="none"><rect x="40" y="26" width="140" height="168" rx="18"/><path d="M65 55h90v30H65zM65 112h18m18 0h18m18 0h18M65 140h18m18 0h18m18 0h18M65 168h18m18 0h18m18 0h18"/></svg></ScrollArt>
        </div>
      </section>

      {/* Fixed Packages */}
      <section id="packages" className="overflow-x-clip scroll-mt-20 border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-5 sm:px-6 lg:px-8">
          <h2 className="font-serif-display text-3xl text-[var(--ink-primary)]">Clear packages for every stage.</h2>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">Choose a starting point for your business. We’ll agree the details in writing.</p>
          <div className={styles.packageControls}>
            <div className={styles.packageTabs} role="group" aria-label="Package category">
              {([ ["websites", "Websites & Portals"], ["systems", "Apps & Business Systems"] ] as const).map(([id, label]) => <button key={id} type="button" onClick={() => setPkgTab(id)} aria-pressed={pkgTab === id} className={styles.packageTab}>
                {pkgTab === id && <motion.span layoutId="pricing-tab-pill" className={styles.tabIndicator} transition={reducedMotion ? { duration: 0 } : SPRING_SNAPPY}/>}<span>{label}</span>
              </button>)}
            </div>
            <CurrencySelector />
          </div>

          <div aria-live="polite"><AnimatePresence mode="wait" initial={false}><motion.div key={pkgTab} className={styles.packageGrid} initial={reducedMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -10 }} transition={reducedMotion ? { duration: 0 } : { duration: DURATION.ui, ease: EASE_OUT }}>
            {activePackages.map((pkg) => <TierSettle key={pkg.id} className={`${styles.packageCard} ${pkg.popular ? styles.featuredPackage : ""}`}>
                {pkg.popular && <span className={styles.popularBadge}>Most popular</span>}
                <div className={styles.packageHeader}>
                  <div className={styles.packageAudience}>{pkg.audience}</div>
                  <h3 className={styles.packageTitle}>{pkg.name}</h3>
                  <p className={styles.packageDescription}>{pkg.description}</p>
                </div>
                <div className={styles.priceBlock}><div>{pkg.fromPrice && <span className={styles.pricePrefix}>From </span>}<strong className="tabular-nums"><AnimatedCurrency amount={pkg.priceTzs} /></strong></div><span>One-time · {pkg.timeline === "Timeline agreed after scoping" ? pkg.timeline : `Ready in ${pkg.timeline}`}</span></div>
                <div className={styles.featureBlock}>
                  <p className={styles.inheritsLabel}>{pkg.inheritsFrom || "Included:"}</p>
                  <ul className={styles.packageFeatures}>{pkg.features.map(feature => <li key={feature}><Check size={15} aria-hidden="true"/><span>{feature}</span></li>)}</ul>
                </div>
                <Link href={`/contact?package=${pkg.id}`} className={`${styles.packageCta} ${pkg.popular ? styles.featuredCta : ""}`}>{pkg.cta}<ArrowRight size={16} strokeWidth={1.75} aria-hidden="true"/></Link>
              </TierSettle>)}
          </motion.div></AnimatePresence></div>
          <div className={styles.trustStrip} aria-label="How we work">{["Written fixed-price agreement", "50% to start · 50% on launch", "Hands-on team walkthrough", "Full code & domain handover"].map(item => <span key={item}><Check size={16} aria-hidden="true"/>{item}</span>)}</div>
          {currency === "USD" && <p className={styles.exchangeNote}>USD values are approximate, using TSh 2,600 per USD; final pricing is confirmed in the written quote.</p>}
          <p className={styles.scopeNote}>Delivery estimates depend on the agreed scope. Hosting renewals, payment-provider fees and ongoing support are confirmed in your quote.</p>
          <details className={styles.comparisonDetails}><summary>Need something custom or comparing plans? <ChevronDown size={18} aria-hidden="true"/></summary><div>{COMPARISON_FAQ.map(item => <details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}</div></details>

          {/* Swahili Advisory Banner */}
          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-muted)]/60 p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-base font-semibold text-[var(--ink-primary)]">
                Je, unahitaji mfumo maalum au msaada wa kuchagua?
              </p>
              <p className="mt-1 text-base text-[var(--ink-secondary)]">
                Wasiliana na wahandisi wetu Clemence &amp; David kwa ushauri wa
                bure wa kiufundi.
              </p>
            </div>
            <a
              href={SITE_INFO.advisoryWhatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Ongea Nasi WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Instant Estimator */}
      <section ref={estimatorRef} id="estimator" className="overflow-x-clip scroll-mt-20 border-b border-[var(--border-hairline)] bg-[var(--bg-muted)]/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
                Instant Estimator · LIVE · {currency}
              </p>
              <ScrollHeading first="Build your own" accent="estimate." className="font-serif-display mt-2 text-4xl text-[var(--ink-primary)]" /><p className={styles.estimatorIntro}>Choose a starting point and optional features. The range is indicative, not a quote; tax and ongoing support depend on your agreement.</p>
            </div>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Controls */}
            <div className="space-y-8 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-7">
              {/* Step 1 */}
              <div>
                <p className="font-mono-tech text-sm font-semibold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                  1 · WHAT DO YOU NEED?
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {ESTIMATOR_BASES.map((base) => {
                    const active = base.id === baseId;
                    return (
                      <motion.button
                        whileTap={reducedMotion ? undefined : { scale: .98 }}
                        key={base.id}
                        type="button"
                        onClick={() => setBaseId(base.id)}
                        aria-pressed={active}
                        className={cn(
                          "rounded-2xl border p-4 text-left",
                          active
                            ? "border-[var(--accent-terracotta)] bg-[#000000] text-white"
                            : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
                        )}
                      >
                        <p className="text-base font-semibold">{base.label}</p>
                        <p
                          className={cn(
                            "font-mono-tech mt-1 text-sm tabular-nums",
                            active
                              ? "text-[#f59e0b]"
                              : "text-[var(--ink-secondary)]"
                          )}
                        >
                          from {formatPrice(base.baseTzs, true)}
                        </p>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2 */}
              <div>
                <p className="font-mono-tech text-sm font-semibold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                  2 · SELECT FEATURES
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {ESTIMATOR_FEATURES.map((feat) => {
                    const checked = selectedFeatures.includes(feat.id);
                    return (
                      <motion.button
                        whileTap={reducedMotion ? undefined : { scale: .98 }}
                        key={feat.id}
                        type="button"
                        onClick={() => toggleFeature(feat.id)}
                        aria-pressed={checked}
                        className={cn(
                          "flex items-center justify-between rounded-2xl border p-3.5 text-left",
                          checked
                            ? "border-[var(--accent-terracotta)] bg-[var(--accent-terracotta)]/10"
                            : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                        )}
                      >
                        <span className="text-base font-medium text-[var(--ink-primary)]">
                          {feat.label}
                        </span>
                        <span className="font-mono-tech text-sm font-semibold tabular-nums text-[var(--accent-terracotta)]">
                          + {formatPrice(feat.addTzs, true)}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3 */}
              <div>
                <p className="font-mono-tech text-sm font-semibold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                  3 · PROJECT OPTIONS
                </p>
                <div className="mt-3 flex flex-wrap gap-4">
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2.5 text-base">
                    <input
                      type="checkbox"
                      checked={includeVat}
                      onChange={(e) => setIncludeVat(e.target.checked)}
                      className="h-4 w-4 accent-[#e84a27]"
                    />
                    <span>Include VAT (18%) added on top</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2.5 text-base">
                    <input
                      type="checkbox"
                      checked={includeSupport}
                      onChange={(e) => setIncludeSupport(e.target.checked)}
                      className="h-4 w-4 accent-[#e84a27]"
                    />
                    <span>Ask about monthly support (quoted separately)</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Live Summary */}
            <div ref={summaryRef} id="estimator-summary" className="scroll-mt-24 flex flex-col justify-between rounded-3xl border border-[var(--border-hairline)] bg-[#000000] p-6 text-white sm:p-8 lg:col-span-5 lg:sticky lg:top-24 self-start">
              <div>
                <p className="font-mono-tech text-sm uppercase tracking-[0.14em] text-[#f59e0b]">
                  ESTIMATED INVESTMENT RANGE
                </p>
                <p aria-live="polite" className="font-serif-display mt-3 text-4xl tabular-nums sm:text-5xl">
                  <AnimatedCurrency amount={minEstimate} /> –{" "}
                  <AnimatedCurrency amount={maxEstimate} />
                </p>
                <p className="font-mono-tech mt-2 flex items-center gap-1.5 text-sm text-white/75">
                  <Clock className="h-3.5 w-3.5 text-[#f59e0b]" />
                  <span>~{activeBase.weeks} · indicative timeline</span>
                </p>

                <div className="mt-7 space-y-2.5 border-y border-white/15 py-5 text-base tabular-nums">
                  <div className="flex justify-between text-white/80">
                    <span>Base ({activeBase.label})</span>
                    <span className="font-mono-tech">
                      {formatPrice(activeBase.baseTzs)}
                    </span>
                  </div>
                  <div className="flex justify-between text-white/80">
                    <span>Features ({selectedFeatures.length})</span>
                    <span className="font-mono-tech">
                      {formatPrice(featuresTotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-white/80">
                    <span>Subtotal</span>
                    <span className="font-mono-tech">
                      {formatPrice(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-white/70">
                    <span>
                      Scope flexibility buffer
                    </span>
                    <span className="font-mono-tech">
                      {formatPrice(contingency)}
                    </span>
                  </div>
                  {includeVat && (
                    <div className="flex justify-between text-white/70">
                      <span>Estimated VAT (18%)</span>
                      <span className="font-mono-tech">
                        {formatPrice(vatHigh)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 text-base font-bold">
                    <span>Upper Bound Total</span>
                    <span className="font-mono-tech text-[#f59e0b]">
                      <AnimatedCurrency amount={maxEstimate} />
                    </span>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-white/70">{includeVat ? "Estimated VAT is included at both ends of the range; confirm applicability with us." : "VAT is not included in this range."} {includeSupport ? "Monthly support is requested but not included in the project range." : "Monthly support is not included in the project range."}</p>
                {/* Complexity Meter */}
                <div className="mt-5">
                  <div className="flex justify-between font-mono-tech text-sm">
                    <span className="text-white/60">PROJECT COMPLEXITY</span>
                    <span>{complexity}/10</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                    <motion.div className="h-full w-full origin-left rounded-full bg-[#e84a27]" initial={false} animate={{ scaleX: complexity / 10 }} transition={reducedMotion ? { duration: 0 } : SPRING_SOFT} />
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <Link
                  href={`/contact?package=${encodeURIComponent(baseId)}&estimate=${estimateQuery}`}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-fill-on-white)] px-6 py-3.5 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[var(--accent-fill-hover)]"
                >
                  <span>Use this estimate in your brief</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <p className="mt-3 text-center text-[13px] text-white/60">
                  Estimates are indicative — every real quote is fixed &amp;
                  written.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Maintenance Plans */}
      <section className="border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            MAINTENANCE &amp; SUPPORT PLANS — AFTER LAUNCH
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {SUPPORT_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={cn(
                  "flex flex-col rounded-3xl border p-7",
                  plan.popular
                    ? "border-[var(--accent-terracotta)] bg-[#000000] text-white"
                    : "border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                )}
              >
                <div className="flex items-center justify-between">
                  <p className="font-mono-tech text-sm uppercase tracking-wider text-[#f59e0b]">
                    {plan.name}
                  </p>
                  {plan.popular && (
                    <span className="font-mono-tech rounded-full bg-[var(--accent-fill-on-white)] px-2 py-0.5 text-[12px] font-semibold">
                      POPULAR
                    </span>
                  )}
                </div>
                <p className="font-serif-display mt-3 text-3xl tabular-nums">
                  {plan.priceTzs ? formatPrice(plan.priceTzs, true) + "/mo" : plan.priceLabel}
                </p>
                <ul className="mt-5 flex-1 space-y-2 text-base opacity-85">
                  {plan.features.map((f) => (
                    <li key={f}>• {f}</li>
                  ))}
                </ul>
                <Link href={`/contact?package=support-${plan.id}`} className={styles.supportCta}>Choose {plan.name} <ArrowRight size={16} aria-hidden="true"/></Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section>
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            FAQ
          </p>
          <h2 className="font-serif-display mt-2 text-4xl text-[var(--ink-primary)]">
            Honest answers, <span className="italic">no jargon.</span>
          </h2>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-sm text-[var(--ink-secondary)]">
            <ShieldCheck className="h-4 w-4 text-[var(--accent-emerald)]" />
            <span>
              Privacy promise: Your data is yours. Encrypted storage, role-based
              access, written data agreements.
            </span>
          </div>

          <div className="mt-8 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen} aria-controls={`faq-answer-${idx}`}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left"
                  >
                    <span className="text-base font-semibold text-[var(--ink-primary)] sm:text-base">
                      {item.q}
                    </span>
                    <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={reducedMotion ? { duration: 0 } : { duration: DURATION.ui, ease: EASE_OUT }}><ChevronDown className="h-4 w-4 shrink-0 text-[var(--ink-secondary)]" /></motion.span>
                  </button>
                  <div id={`faq-answer-${idx}`}>
                    <AnimatePresence initial={false}>{isOpen && <motion.div initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={reducedMotion ? { duration: 0 } : { duration: DURATION.ui, ease: EASE_OUT }} className="overflow-hidden"><div className="border-t border-[var(--border-hairline)] px-5 pb-5 pt-3 text-base leading-relaxed text-[var(--ink-secondary)]">{item.a}</div></motion.div>}</AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      </div>
      <AnimatePresence>
        {estimatorVisible && !summaryVisible && <motion.aside
          className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#0b0d12]/95 px-4 py-3 text-white shadow-2xl backdrop-blur-md lg:hidden"
          initial={reducedMotion ? false : { y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reducedMotion ? { opacity: 1 } : { y: 24, opacity: 0 }} transition={reducedMotion ? { duration: 0 } : { duration: DURATION.ui, ease: EASE_OUT }}
          aria-label="Current estimate">
          <div className="min-w-0"><p className="font-mono-tech text-[10px] uppercase tracking-wide text-white/75">ESTIMATE · {selectedFeatures.length} features</p><p className="text-sm font-bold tabular-nums sm:text-base"><AnimatedCurrency amount={minEstimate} /> – <AnimatedCurrency amount={maxEstimate} /></p></div>
          <Link href={`/contact?package=${encodeURIComponent(baseId)}&estimate=${estimateQuery}`} className="inline-flex min-h-[44px] shrink-0 items-center rounded-full bg-[var(--accent-fill-on-white)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-fill-hover)]">Review brief →</Link>
        </motion.aside>}
      </AnimatePresence>
    </>
  );
}
