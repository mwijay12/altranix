import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PROCESS_PHASES, SITE_INFO } from "@/data/altraware";
import { FilmGrain, BlueprintGrid } from "@/components/TechTextures";
import { ProcessStepDeck } from "@/components/ProcessStepDeck";

export const metadata: Metadata = {
  title: "Our Process — A Clear Njia",
  description:
    "Five written phases from Discovery & Scope to Launch & Care. Approve each step before we bill the next.",
};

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
        <FilmGrain opacity={0.04} />
        <BlueprintGrid />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            How we work · Njia Yetu
          </p>
          <h1 className="font-serif-display mt-4 max-w-4xl text-5xl leading-[1.02] tracking-tight text-[var(--ink-primary)] sm:text-6xl lg:text-7xl">
            No surprises.{" "}
            <span className="italic text-[var(--accent-terracotta)]">
              Just a clear path.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-[var(--ink-secondary)]">
            Every project follows five written phases. You approve each step
            before we bill the next.
          </p>
        </div>
      </section>

      {/* Interactive 5-Phase Curling Card Deck */}
      <ProcessStepDeck />

      {/* 5 Phases Timeline */}
      <section className="border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {PROCESS_PHASES.map((phase) => (
              <article
                key={phase.number}
                className="grid gap-6 py-10 sm:grid-cols-12 sm:items-start"
              >
                <div className="sm:col-span-3">
                  <span className="font-serif-display tabular-nums text-5xl text-[var(--accent-terracotta)]">
                    {phase.number}
                  </span>
                  <p className="font-mono-tech mt-2 text-xs uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                    {phase.week}
                  </p>
                </div>

                <div className="sm:col-span-6">
                  <h2 className="font-serif-display text-3xl text-[var(--ink-primary)]">
                    {phase.title}
                  </h2>
                  <p className="mt-2 text-sm font-medium text-[var(--ink-primary)]">
                    {phase.summary}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {phase.detail}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 sm:col-span-3 sm:justify-end">
                  {phase.deliverables.map((d) => (
                    <span
                      key={d}
                      className="font-mono-tech rounded-full border border-[var(--border-hairline)] px-3 py-1 text-xs text-[var(--ink-primary)]"
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Delivery, seen live */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-muted)]/35">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            Delivery, seen live
          </p>
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <figure className="m-0">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-[var(--bg-muted)]">
                <img
                  src={SITE_INFO.analyticsImage}
                  alt="Analytics that owners read"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-3 text-sm text-[var(--ink-secondary)]">
                Analytics that owners read
              </figcaption>
            </figure>
            <figure className="m-0">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-[var(--bg-muted)]">
                <img
                  src={SITE_INFO.rememberImage}
                  alt="Be the Website They Remember"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-3 text-sm text-[var(--ink-secondary)]">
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
                <span className="font-mono-tech text-xs text-[var(--accent-terracotta)]">
                  {g.index}
                </span>
                <h3 className="mt-2 text-lg font-medium text-[var(--ink-primary)]">
                  {g.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {g.desc}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section>
        <div className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 lg:px-8 lg:py-24">
          <h2 className="font-serif-display text-4xl text-[var(--ink-primary)] sm:text-5xl">
            Ready to walk the <span className="italic">path</span> with us?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-[var(--ink-secondary)]">
            Phase one costs you a conversation. Everything after that is
            written down.
          </p>
          <div className="mt-8">
            <Link
              href="/contact"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#000000] px-7 py-3.5 text-sm font-medium text-white transition hover:opacity-80 dark:bg-[#e84a27]"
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
