"use client";

import { TierSettle } from "@/components/ui/scroll-choreography";
import { ScrollHeading } from "@/components/ScrollHeading";

import React, { useState } from "react";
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
  const { currency, setCurrency, formatPrice } = useApp();
  const [pkgTab, setPkgTab] = useState<"websites" | "systems">("websites");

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
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border-hairline)]">
        
        
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            Transparent Pricing
          </p>
          <h1 className="font-serif-display mt-3 max-w-4xl text-5xl leading-[1.04] tracking-tight text-[var(--ink-primary)] sm:text-6xl">
            Tell us your vision.{" "}
            <span className="italic text-[var(--accent-terracotta)]">
              We&apos;ll cost it honestly.
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-[var(--ink-secondary)]">
            Fixed packages, written quotes and honest estimates. Pick what you
            need — the estimator turns your choices into a realistic range,
            and indicative timeline in seconds. Support is priced separately.
          </p>
          <CurrencySelector />
          <div className={styles.heroActions}><a href="#packages">Explore packages <ArrowRight size={16}/></a><a href="#estimator">Build an estimate <ArrowRight size={16}/></a></div>
          <svg className={styles.heroArt} viewBox="0 0 220 220" fill="none" aria-hidden="true"><rect x="35" y="25" width="150" height="170" rx="20"/><path d="M60 60h100M60 85h100M60 110h35M60 135h35M60 160h35M125 110h35M125 135h35M125 160h35"/></svg>
        </div>
      </section>

      {/* Fixed Packages */}
      <section id="packages" className="scroll-mt-20 border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
                FIXED PACKAGES · CLEAR ROADMAPS
              </p>
              <h2 className="font-serif-display mt-2 text-4xl text-[var(--ink-primary)]">
                Transparent software pricing, without excuses.
              </h2>
              <p className="mt-2 max-w-2xl text-base text-[var(--ink-secondary)]">
                Choose the package suited for your stage of growth. Every
                engagement includes a written agreement, concrete delivery
                milestones, and complete source code handover from Dar es
                Salaam.
              </p>
            </div>

            {/* Currency & Category Switchers */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
                <button
                  type="button"
                  onClick={() => setCurrency("TZS")}
                  aria-pressed={currency === "TZS"}
                  className={cn(
                    "font-mono-tech min-h-[44px] rounded-full px-3.5 py-1.5 text-sm font-semibold",
                    currency === "TZS"
                      ? "bg-[#000000] text-white dark:bg-[#e84a27]"
                      : "text-[var(--ink-secondary)]"
                  )}
                >
                  TSh
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency("USD")}
                  aria-pressed={currency === "USD"}
                  className={cn(
                    "font-mono-tech min-h-[44px] rounded-full px-3.5 py-1.5 text-sm font-semibold",
                    currency === "USD"
                      ? "bg-[#000000] text-white dark:bg-[#e84a27]"
                      : "text-[var(--ink-secondary)]"
                  )}
                >
                  $ USD
                </button>
              </div>
            </div>
          </div>

          <p className={styles.exchangeNote}>USD values are approximate, using TSh 2,600 per USD; final pricing is confirmed in the written quote.</p>
          <div className="mt-8 inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
            <button
              type="button"
              onClick={() => setPkgTab("websites")}
              aria-pressed={pkgTab === "websites"}
              className={cn(
                "min-h-[44px] rounded-full px-5 py-2 text-sm font-semibold sm:text-base",
                pkgTab === "websites"
                  ? "bg-[#000000] text-white dark:bg-[#e84a27]"
                  : "text-[var(--ink-secondary)]"
              )}
            >
              Websites &amp; Portals
            </button>
            <button
              type="button"
              onClick={() => setPkgTab("systems")}
              aria-pressed={pkgTab === "systems"}
              className={cn(
                "min-h-[44px] rounded-full px-5 py-2 text-sm font-semibold sm:text-base",
                pkgTab === "systems"
                  ? "bg-[#000000] text-white dark:bg-[#e84a27]"
                  : "text-[var(--ink-secondary)]"
              )}
            >
              Apps &amp; Business Systems
            </button>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3" aria-live="polite">
            {activePackages.map((pkg) => (
              <TierSettle
                key={pkg.id}
                popular={pkg.popular}
                className={cn(
                  `flex flex-col justify-between rounded-3xl border p-7 ${styles.packageCard}`,
                  pkg.popular
                    ? "border-[var(--accent-terracotta)] bg-[#000000] text-white shadow-xl"
                    : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "text-sm font-semibold",
                        pkg.popular
                          ? "text-[#f59e0b]"
                          : "text-[var(--accent-terracotta)]"
                      )}
                    >
                      {pkg.audience}
                    </span>
                    {pkg.popular && (
                      <span className="font-mono-tech rounded-full bg-[#e84a27] px-2.5 py-0.5 text-[12px] font-semibold uppercase text-white">
                        Most Popular
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif-display mt-3 text-3xl">
                    {pkg.name}
                  </h3>
                  <p
                    className={cn(
                      "mt-2 text-base leading-relaxed",
                      pkg.popular
                        ? "text-white/75"
                        : "text-[var(--ink-secondary)]"
                    )}
                  >
                    {pkg.description}
                  </p>

                  <div className="mt-6 border-y border-current/10 py-4">
                    <span className="font-mono-tech text-3xl font-bold">
                      {formatPrice(pkg.priceTzs)}
                    </span>
                    <span className="ml-2 text-sm opacity-65">
                      / fixed quote
                    </span>
                  </div>

                  <ul className="mt-6 space-y-2.5 text-base">
                    {pkg.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="font-mono-tech mt-6 text-[13px] uppercase tracking-wider opacity-60">
                    Includes Complimentary:
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-sm opacity-80">
                    {pkg.complimentary.map((c) => (
                      <li key={c}>+ {c}</li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/contact?package=${pkg.id}`}
                  className={cn(
                    "mt-8 inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition",
                    pkg.popular
                      ? "bg-[#e84a27] text-white hover:bg-[#c93b1c]"
                      : "bg-[#000000] text-white hover:bg-[#222222] dark:bg-[var(--bg-muted)] dark:text-white"
                  )}
                >
                  {pkg.cta}
                </Link>
              </TierSettle>
            ))}
          </div>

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
      <section id="estimator" className="scroll-mt-20 border-b border-[var(--border-hairline)] bg-[var(--bg-muted)]/40">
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
                      <button
                        key={base.id}
                        type="button"
                        onClick={() => setBaseId(base.id)}
                        aria-pressed={active}
                        className={cn(
                          "rounded-2xl border p-4 text-left transition",
                          active
                            ? "border-[var(--accent-terracotta)] bg-[#000000] text-white"
                            : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
                        )}
                      >
                        <p className="text-base font-semibold">{base.label}</p>
                        <p
                          className={cn(
                            "font-mono-tech mt-1 text-sm",
                            active
                              ? "text-[#f59e0b]"
                              : "text-[var(--ink-secondary)]"
                          )}
                        >
                          from {formatPrice(base.baseTzs, true)}
                        </p>
                      </button>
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
                      <button
                        key={feat.id}
                        type="button"
                        onClick={() => toggleFeature(feat.id)}
                        aria-pressed={checked}
                        className={cn(
                          "flex items-center justify-between rounded-2xl border p-3.5 text-left transition",
                          checked
                            ? "border-[var(--accent-terracotta)] bg-[var(--accent-terracotta)]/10"
                            : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                        )}
                      >
                        <span className="text-base font-medium text-[var(--ink-primary)]">
                          {feat.label}
                        </span>
                        <span className="font-mono-tech text-sm font-semibold text-[var(--accent-terracotta)]">
                          + {formatPrice(feat.addTzs, true)}
                        </span>
                      </button>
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
            <div className="flex flex-col justify-between rounded-3xl border border-[var(--border-hairline)] bg-[#000000] p-6 text-white sm:p-8 lg:col-span-5">
              <div>
                <p className="font-mono-tech text-sm uppercase tracking-[0.14em] text-[#f59e0b]">
                  ESTIMATED INVESTMENT RANGE
                </p>
                <p aria-live="polite" className="font-serif-display mt-3 text-4xl sm:text-5xl">
                  {formatPrice(minEstimate)} –{" "}
                  {formatPrice(maxEstimate)}
                </p>
                <p className="font-mono-tech mt-2 flex items-center gap-1.5 text-sm text-white/75">
                  <Clock className="h-3.5 w-3.5 text-[#f59e0b]" />
                  <span>~{activeBase.weeks} · indicative timeline</span>
                </p>

                <div className="mt-7 space-y-2.5 border-y border-white/15 py-5 text-base">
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
                      Upper-range allowance (18% of subtotal)
                    </span>
                    <span className="font-mono-tech">
                      {formatPrice(contingency)}
                    </span>
                  </div>
                  {includeVat && (
                    <div className="flex justify-between text-white/70">
                      <span>Estimated VAT on upper range (18%)</span>
                      <span className="font-mono-tech">
                        {formatPrice(vatHigh)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 text-base font-bold">
                    <span>Upper Bound Total</span>
                    <span className="font-mono-tech text-[#f59e0b]">
                      {formatPrice(maxEstimate)}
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
                    <div
                      className="h-full w-full origin-left rounded-full bg-[#e84a27] transition-transform duration-300 ease-out"
                      style={{ transform: `scaleX(${complexity / 10})` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <Link
                  href={`/contact?package=${encodeURIComponent(baseId)}&estimate=${estimateQuery}`}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#e84a27] px-6 py-3.5 text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-[#c93b1c]"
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
                  "rounded-3xl border p-7",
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
                    <span className="font-mono-tech rounded-full bg-[#e84a27] px-2 py-0.5 text-[12px] font-semibold">
                      POPULAR
                    </span>
                  )}
                </div>
                <p className="font-serif-display mt-3 text-3xl">
                  {plan.priceTzs ? formatPrice(plan.priceTzs, true) + "/mo" : plan.priceLabel}
                </p>
                <ul className="mt-5 space-y-2 text-base opacity-85">
                  {plan.features.map((f) => (
                    <li key={f}>• {f}</li>
                  ))}
                </ul>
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
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-[var(--ink-secondary)] transition-transform",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>
                    <div id={`faq-answer-${idx}`} hidden={!isOpen} className="border-t border-[var(--border-hairline)] px-5 pb-5 pt-3 text-base leading-relaxed text-[var(--ink-secondary)]">
                      {item.a}
                    </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      </div>
    </>
  );
}
