import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { ArrowRight, FileSignature, Layers, Lock } from "lucide-react";
import { PROCESS_PHASES, SITE_INFO } from "@/data/altraware";

export const metadata: Metadata = {
  title: "Our Process — A Clear Njia",
  description:
    "Five written phases from Discovery & Scope to Launch & Care. Approve each step before we bill the next.",
};

const GUARANTEES = [
  {
    icon: FileSignature,
    title: "Written agreements",
    desc: "Scope, price and timeline in writing — in Kiswahili or English — before any work starts.",
  },
  {
    icon: Layers,
    title: "Phase-based billing",
    desc: "You approve each phase before the next is billed. No surprise invoices, ever.",
  },
  {
    icon: Lock,
    title: "Your data is yours",
    desc: "Full handover of code, credentials and exports at launch. No lock-in.",
  },
];

export default function ProcessPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-editorial-grid border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            How we work · Njia Yetu
          </p>
          <h1 className="font-serif-display mt-3 max-w-4xl text-5xl leading-[1.04] tracking-tight text-[var(--ink-primary)] sm:text-6xl">
            No surprises.{" "}
            <span className="italic text-[var(--accent-terracotta)]">
              Just a clear path.
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-[var(--ink-secondary)]">
            Every project follows five written phases. You approve each step
            before we bill the next.
          </p>
        </div>
      </section>

      {/* 5 Phases Timeline */}
      <section className="border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="space-y-6">
            {PROCESS_PHASES.map((phase) => (
              <div
                key={phase.number}
                className="grid gap-6 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7 sm:grid-cols-12 sm:items-center"
              >
                <div className="sm:col-span-3">
                  <span className="font-serif-display text-5xl text-[var(--accent-terracotta)]">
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
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {phase.detail}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 sm:col-span-3 sm:justify-end">
                  {phase.deliverables.map((d) => (
                    <span
                      key={d}
                      className="font-mono-tech rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1 text-xs font-medium text-[var(--ink-primary)]"
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Delivery, seen live */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-muted)]/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            Delivery, seen live
          </p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl">
                <img
                  src={SITE_INFO.analyticsImage}
                  alt="Analytics that owners read"
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="px-2 py-3 text-sm font-medium text-[var(--ink-secondary)]">
                Analytics that owners read
              </p>
            </div>
            <div className="overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl">
                <img
                  src={SITE_INFO.rememberImage}
                  alt="Be the Website They Remember"
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="px-2 py-3 text-sm font-medium text-[var(--ink-secondary)]">
                Be the Website They Remember
              </p>
            </div>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {GUARANTEES.map((g) => {
              const Icon = g.icon;
              return (
                <div
                  key={g.title}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-muted)] text-[var(--accent-terracotta)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-[var(--ink-primary)]">
                    {g.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {g.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section>
        <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-20">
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
              className="inline-flex items-center gap-2 rounded-full bg-[#0A1735] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#162d5e] dark:bg-[#C85A32]"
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
