"use client";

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
import { FilmGrain, BlueprintGrid } from "@/components/TechTextures";
import {
  PACKAGES,
  ESTIMATOR_BASES,
  ESTIMATOR_FEATURES,
  SUPPORT_PLANS,
  FAQS,
  SITE_INFO,
} from "@/data/altraware";
import { useApp } from "@/components/Providers";
import { cn } from "@/lib/utils";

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
  const contingencyRate = 0.18;
  const contingency = Math.round(subtotal * contingencyRate);
  const vatAmount = includeVat ? Math.round(subtotal * 0.18) : 0;
  const maxEstimate = subtotal + contingency + vatAmount;

  const estimateQuery = encodeURIComponent(
    `I'm interested in a ${activeBase.label.toLowerCase()} project (${formatPrice(
      subtotal,
      true
    )} – ${formatPrice(maxEstimate, true)}). Features: ${
      selectedFeatures.length > 0
        ? selectedFeatures
            .map(
              (id) => ESTIMATOR_FEATURES.find((f) => f.id === id)?.label ?? id
            )
            .join(", ")
        : "standard"
    }${includeSupport ? " + monthly support plan" : ""}.`
  );

  const activePackages =
    pkgTab === "websites" ? PACKAGES.websites : PACKAGES.systems;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border-hairline)]">
        <FilmGrain opacity={0.04} />
        <BlueprintGrid />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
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
            timeline and monthly cost in seconds.
          </p>
        </div>
      </section>

      {/* Fixed Packages */}
      <section className="border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
                FIXED PACKAGES · CLEAR ROADMAPS
              </p>
              <h2 className="font-serif-display mt-2 text-4xl text-[var(--ink-primary)]">
                Transparent software pricing, without excuses.
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[var(--ink-secondary)]">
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
                  className={cn(
                    "font-mono-tech rounded-full px-3.5 py-1.5 text-xs font-semibold",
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
                  className={cn(
                    "font-mono-tech rounded-full px-3.5 py-1.5 text-xs font-semibold",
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

          <div className="mt-8 inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
            <button
              type="button"
              onClick={() => setPkgTab("websites")}
              className={cn(
                "rounded-full px-5 py-2 text-xs font-semibold sm:text-sm",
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
              className={cn(
                "rounded-full px-5 py-2 text-xs font-semibold sm:text-sm",
                pkgTab === "systems"
                  ? "bg-[#000000] text-white dark:bg-[#e84a27]"
                  : "text-[var(--ink-secondary)]"
              )}
            >
              Apps &amp; Business Systems
            </button>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {activePackages.map((pkg) => (
              <div
                key={pkg.id}
                className={cn(
                  "flex flex-col justify-between rounded-3xl border p-7",
                  pkg.popular
                    ? "border-[var(--accent-terracotta)] bg-[#000000] text-white shadow-xl"
                    : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "text-xs font-semibold",
                        pkg.popular
                          ? "text-[#f59e0b]"
                          : "text-[var(--accent-terracotta)]"
                      )}
                    >
                      {pkg.audience}
                    </span>
                    {pkg.popular && (
                      <span className="font-mono-tech rounded-full bg-[#e84a27] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                        Most Popular
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif-display mt-3 text-3xl">
                    {pkg.name}
                  </h3>
                  <p
                    className={cn(
                      "mt-2 text-sm leading-relaxed",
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
                    <span className="ml-2 text-xs opacity-65">
                      / fixed quote
                    </span>
                  </div>

                  <ul className="mt-6 space-y-2.5 text-sm">
                    {pkg.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="font-mono-tech mt-6 text-[11px] uppercase tracking-wider opacity-60">
                    Includes Complimentary:
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-xs opacity-80">
                    {pkg.complimentary.map((c) => (
                      <li key={c}>+ {c}</li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/contact?package=${pkg.id}`}
                  className={cn(
                    "mt-8 inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-xs font-semibold transition",
                    pkg.popular
                      ? "bg-[#e84a27] text-white hover:bg-[#c93b1c]"
                      : "bg-[#000000] text-white hover:bg-[#222222] dark:bg-[var(--bg-muted)] dark:text-white"
                  )}
                >
                  {pkg.cta}
                </Link>
              </div>
            ))}
          </div>

          {/* Swahili Advisory Banner */}
          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-muted)]/60 p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-base font-semibold text-[var(--ink-primary)]">
                Je, unahitaji mfumo maalum au msaada wa kuchagua?
              </p>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                Wasiliana na wahandisi wetu Clemence &amp; David kwa ushauri wa
                bure wa kiufundi.
              </p>
            </div>
            <a
              href={SITE_INFO.advisoryWhatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Ongea Nasi WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Instant Estimator */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-muted)]/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
                Instant Estimator · LIVE · {currency}
              </p>
              <h2 className="font-serif-display mt-2 text-4xl text-[var(--ink-primary)]">
                Build your own estimate.
              </h2>
            </div>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Controls */}
            <div className="space-y-8 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-7">
              {/* Step 1 */}
              <div>
                <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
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
                        className={cn(
                          "rounded-2xl border p-4 text-left transition",
                          active
                            ? "border-[var(--accent-terracotta)] bg-[#000000] text-white"
                            : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
                        )}
                      >
                        <p className="text-sm font-semibold">{base.label}</p>
                        <p
                          className={cn(
                            "font-mono-tech mt-1 text-xs",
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
                <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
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
                        className={cn(
                          "flex items-center justify-between rounded-2xl border p-3.5 text-left transition",
                          checked
                            ? "border-[var(--accent-terracotta)] bg-[var(--accent-terracotta)]/10"
                            : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                        )}
                      >
                        <span className="text-sm font-medium text-[var(--ink-primary)]">
                          {feat.label}
                        </span>
                        <span className="font-mono-tech text-xs font-semibold text-[var(--accent-terracotta)]">
                          + {formatPrice(feat.addTzs, true)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3 */}
              <div>
                <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                  3 · PROJECT OPTIONS
                </p>
                <div className="mt-3 flex flex-wrap gap-4">
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm">
                    <input
                      type="checkbox"
                      checked={includeVat}
                      onChange={(e) => setIncludeVat(e.target.checked)}
                      className="h-4 w-4 accent-[#e84a27]"
                    />
                    <span>Include VAT (18%) added on top</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm">
                    <input
                      type="checkbox"
                      checked={includeSupport}
                      onChange={(e) => setIncludeSupport(e.target.checked)}
                      className="h-4 w-4 accent-[#e84a27]"
                    />
                    <span>Include monthly support plan</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Live Summary */}
            <div className="flex flex-col justify-between rounded-3xl border border-[var(--border-hairline)] bg-[#000000] p-6 text-white sm:p-8 lg:col-span-5">
              <div>
                <p className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#f59e0b]">
                  ESTIMATED INVESTMENT RANGE
                </p>
                <p className="font-serif-display mt-3 text-4xl sm:text-5xl">
                  {formatPrice(subtotal, true)} –{" "}
                  {formatPrice(maxEstimate, true)}
                </p>
                <p className="font-mono-tech mt-2 flex items-center gap-1.5 text-xs text-white/75">
                  <Clock className="h-3.5 w-3.5 text-[#f59e0b]" />
                  <span>~{activeBase.weeks} · includes design + training</span>
                </p>

                <div className="mt-7 space-y-2.5 border-y border-white/15 py-5 text-sm">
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
                      Contingency (18% by complexity {complexity}/10)
                    </span>
                    <span className="font-mono-tech">
                      {formatPrice(contingency)}
                    </span>
                  </div>
                  {includeVat && (
                    <div className="flex justify-between text-white/70">
                      <span>VAT (18%)</span>
                      <span className="font-mono-tech">
                        {formatPrice(vatAmount)}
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

                {/* Complexity Meter */}
                <div className="mt-5">
                  <div className="flex justify-between font-mono-tech text-xs">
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
                  href={`/contact?estimate=${estimateQuery}`}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#e84a27] px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#c93b1c]"
                >
                  <span>Use this estimate in your brief</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <p className="mt-3 text-center text-[11px] text-white/60">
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
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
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
                  <p className="font-mono-tech text-xs uppercase tracking-wider text-[#f59e0b]">
                    {plan.name}
                  </p>
                  {plan.popular && (
                    <span className="font-mono-tech rounded-full bg-[#e84a27] px-2 py-0.5 text-[10px] font-semibold">
                      POPULAR
                    </span>
                  )}
                </div>
                <p className="font-serif-display mt-3 text-3xl">
                  {plan.priceTzs ? formatPrice(plan.priceTzs, true) + "/mo" : plan.priceLabel}
                </p>
                <ul className="mt-5 space-y-2 text-sm opacity-85">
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
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            FAQ
          </p>
          <h2 className="font-serif-display mt-2 text-4xl text-[var(--ink-primary)]">
            Honest answers, <span className="italic">no jargon.</span>
          </h2>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs text-[var(--ink-secondary)]">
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
                    className="flex w-full items-center justify-between gap-4 p-5 text-left"
                  >
                    <span className="text-sm font-semibold text-[var(--ink-primary)] sm:text-base">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-[var(--ink-secondary)] transition-transform",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[var(--border-hairline)] px-5 pb-5 pt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
