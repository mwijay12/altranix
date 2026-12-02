"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, CheckCircle2, Terminal } from "lucide-react";
import { SERVICES, TECH_STACK } from "@/data/altraware";
import { useApp } from "@/components/Providers";
import { CtaBand } from "@/components/CtaBand";
import {
  FilmGrain,
  BlueprintGrid,
  OfflineSyncTopologySvg,
} from "@/components/TechTextures";
import { cn } from "@/lib/utils";

export default function ServicesPage() {
  const { formatPrice } = useApp();
  const [selectedId, setSelectedId] = useState<string>(SERVICES[0].id);
  const activeCraft =
    SERVICES.find((s) => s.id === selectedId) ?? SERVICES[0];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border-hairline)]">
        <FilmGrain opacity={0.04} />
        <BlueprintGrid />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            What we build · Tunachojenga
          </p>
          <h1 className="font-serif-display mt-3 max-w-4xl text-5xl leading-[1.04] tracking-tight text-[var(--ink-primary)] sm:text-6xl">
            Three crafts.{" "}
            <span className="italic text-[var(--accent-terracotta)]">
              One standard: excellent.
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-[var(--ink-secondary)]">
            From high-impact business sites to platforms that run your entire
            operation. Select each craft below to preview deliverables, speed
            targets, and starting investment.
          </p>
        </div>
      </section>

      {/* Interactive Craft Selector */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-muted)]/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            Act II — What We Build · Three Crafts
          </p>
          <h2 className="font-serif-display mt-2 text-3xl text-[var(--ink-primary)] sm:text-4xl">
            Pick a craft — <span className="italic">see the detail.</span>
          </h2>

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Craft Tabs */}
            <div className="space-y-3 lg:col-span-5">
              {SERVICES.map((svc) => {
                const active = svc.id === activeCraft.id;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => setSelectedId(svc.id)}
                    className={cn(
                      "w-full rounded-2xl border p-5 text-left transition",
                      active
                        ? "border-[var(--accent-terracotta)] bg-[#000000] text-white shadow-lg"
                        : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent-terracotta)]"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "font-mono-tech text-xs font-semibold",
                          active
                            ? "text-[#f59e0b]"
                            : "text-[var(--accent-terracotta)]"
                        )}
                      >
                        {svc.number}
                      </span>
                      <span
                        className={cn(
                          "font-mono-tech text-xs",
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
                        "mt-1 text-sm",
                        active ? "text-white/80" : "text-[var(--ink-secondary)]"
                      )}
                    >
                      {svc.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active Craft Detail */}
            <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7 sm:p-9 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {activeCraft.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono-tech rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1 text-[11px] font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="font-mono-tech text-sm font-bold text-[var(--accent-terracotta)]">
                  Starting from {formatPrice(activeCraft.startingPriceTzs)}
                </span>
              </div>

              <h3 className="font-serif-display mt-5 text-4xl text-[var(--ink-primary)]">
                {activeCraft.title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-[var(--ink-secondary)]">
                {activeCraft.description}
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-3">
                {activeCraft.pillars.map((pillar) => (
                  <div
                    key={pillar.title}
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4"
                  >
                    <p className="font-mono-tech text-[11px] font-semibold text-[var(--accent-terracotta)]">
                      {pillar.metric}
                    </p>
                    <h4 className="mt-1.5 text-sm font-semibold text-[var(--ink-primary)]">
                      {pillar.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {pillar.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={`#${activeCraft.id}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#000000] px-5 py-2.5 text-xs font-semibold text-white dark:bg-[#e84a27]"
                >
                  <span>Jump to {activeCraft.title}</span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </a>
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] px-5 py-2.5 text-xs font-semibold text-[var(--ink-primary)]"
                >
                  <span>Estimate project cost</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Sections */}
      <section className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
        {SERVICES.map((svc) => (
          <div
            key={svc.id}
            id={svc.id}
            className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
          >
            <div className="grid items-start gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="font-mono-tech text-xs font-semibold text-[var(--accent-terracotta)]">
                  {svc.number} · {svc.timeline}
                </span>
                <h2 className="font-serif-display mt-2 text-4xl text-[var(--ink-primary)] sm:text-5xl">
                  {svc.title}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[var(--ink-secondary)]">
                  {svc.description}
                </p>

                <div className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3">
                  <span className="text-xs uppercase tracking-wider text-[var(--ink-secondary)]">
                    Starting from
                  </span>
                  <span className="font-mono-tech text-lg font-bold text-[var(--ink-primary)]">
                    {formatPrice(svc.startingPriceTzs)}
                  </span>
                </div>

                <ul className="mt-7 space-y-4">
                  {svc.pillars.map((pillar) => (
                    <li
                      key={pillar.title}
                      className="flex items-start gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                    >
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-emerald)]" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[var(--ink-primary)]">
                            {pillar.title}
                          </span>
                          <span className="font-mono-tech rounded-full bg-[var(--bg-muted)] px-2 py-0.5 text-[10px] text-[var(--accent-terracotta)]">
                            {pillar.metric}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                          {pillar.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:col-span-6">
                {svc.images.map((img) => (
                  <div
                    key={img.caption}
                    className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5"
                  >
                    <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[var(--bg-muted)]">
                      <img
                        src={img.src}
                        alt={img.caption}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="px-2 py-2 text-xs font-medium text-[var(--ink-secondary)]">
                      {img.caption}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Global stack. Local sense. */}
      <section className="relative overflow-hidden bg-[#060709] text-[#F7F5F0]">
        <FilmGrain opacity={0.065} />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mb-12 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="font-mono-tech mb-3 text-[11px] uppercase tracking-[0.16em] text-[#F59E0B]">
              Offline-First Sync Architecture · Dar es Salaam Edge
            </p>
            <OfflineSyncTopologySvg className="h-auto w-full text-[#F7F5F0]" />
          </div>
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#f59e0b]">
                Craft — Modern Engineering
              </p>
              <h2 className="font-serif-display mt-3 text-4xl sm:text-5xl">
                Global stack. <span className="italic">Local sense.</span>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-white/75">
                We build on Next.js 16 + TypeScript — the same foundation used
                by world-class teams — then tune every byte for Tanzanian
                networks, devices and wallets.
              </p>

              {/* Build Terminal */}
              <div className="mt-8 rounded-2xl border border-white/15 bg-black/35 p-5 font-mono-tech text-xs">
                <div className="flex items-center justify-between border-b border-white/10 pb-3 text-white/60">
                  <span className="inline-flex items-center gap-2">
                    <Terminal className="h-3.5 w-3.5 text-[#f59e0b]" />
                    PRODUCTION · ALTRAWARE CLOUD
                  </span>
                  <span className="text-emerald-400">ONLINE</span>
                </div>
                <div className="mt-4 space-y-2 text-white/90">
                  <p>▲ next build — Next.js 16.3</p>
                  <p className="text-emerald-400">✓ Compiled in 4.2s</p>
                  <p className="text-emerald-400">✓ 42 routes · 0 errors</p>
                  <p className="text-emerald-400">
                    ✓ Lighthouse 98 / 100 / 100 / 100
                  </p>
                  <p className="text-sky-300">
                    ✓ Deployed → Dar es Salaam edge
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {TECH_STACK.map((item) => (
                <div
                  key={item.name}
                  className="rounded-2xl border border-white/12 bg-white/5 p-5"
                >
                  <p className="text-base font-semibold text-white">
                    {item.name}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">
                    {item.desc}
                  </p>
                  <p className="font-mono-tech mt-4 text-[11px] uppercase tracking-wider text-[#f59e0b]">
                    {item.meta}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Honest advice"
        title="Not sure which craft fits?"
        subtitle="Tell us the problem — we'll recommend the honest solution, even if it's smaller than you expected."
      />
    </>
  );
}
