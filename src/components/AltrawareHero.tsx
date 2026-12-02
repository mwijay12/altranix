"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, WifiOff, ShieldCheck, Globe } from "lucide-react";
import { SITE_INFO } from "@/data/altraware";
import { useApp } from "./Providers";

export function AltrawareHero() {
  const { lang } = useApp();

  return (
    <section className="bg-editorial-grid relative overflow-hidden border-b border-[var(--border-hairline)]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        {/* Top Metadata Strip */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <div className="font-mono-tech flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
            <span>
              {SITE_INFO.location} · 6.7924° S
            </span>
          </div>
          <p className="font-mono-tech text-xs text-[var(--ink-secondary)]">
            {SITE_INFO.founded} — Tanzanian software studio — websites, apps &amp; systems
          </p>
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7">
            <h1 className="font-serif-display text-5xl leading-[1.02] tracking-tight text-[var(--ink-primary)] sm:text-6xl lg:text-[4.5rem]">
              Mizizi ya nyumbani.{" "}
              <span className="block italic text-[var(--accent-terracotta)]">
                Ufundi wa dunia.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--ink-secondary)] sm:text-xl">
              {lang === "SW"
                ? "Tuna mizizi nyumbani, tunaunda kwa viwango vya dunia. Tunatengeneza tovuti za kasi, app za simu na mifumo ya biashara — kwa Kiswahili na Kiingereza, M-Pesa ndani yake, na msaada wa kudumu."
                : "Rooted at home. Engineered for the world. We design fast, mobile-first websites, apps and business systems — in Kiswahili and English, with M-Pesa at the core and support that stays."}
            </p>

            {/* Primary Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#0A1735] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#132652] dark:bg-[#C85A32] dark:hover:bg-[#b04d28]"
              >
                <span>
                  {lang === "SW" ? "Anza mradi wako" : "Start your project"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/platforms"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-3.5 text-sm font-semibold text-[var(--ink-primary)] transition hover:border-[var(--accent-terracotta)]"
              >
                <span>
                  {lang === "SW" ? "Jaribu Faida POS live" : "See Faida POS live"}
                </span>
                <ArrowUpRight className="h-4 w-4 text-[var(--accent-terracotta)]" />
              </Link>
            </div>

            {/* Three Key Studio Proof Pills */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[var(--border-hairline)] pt-7">
              <div>
                <p className="font-serif-display text-3xl text-[var(--ink-primary)] sm:text-4xl">
                  11
                </p>
                <p className="font-mono-tech mt-1 text-[11px] uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
                  In production
                </p>
              </div>
              <div>
                <p className="font-serif-display text-3xl text-[var(--ink-primary)] sm:text-4xl">
                  2
                </p>
                <p className="font-mono-tech mt-1 text-[11px] uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
                  Languages · SW / EN
                </p>
              </div>
              <div>
                <p className="font-serif-display text-3xl text-[var(--ink-primary)] sm:text-4xl">
                  2G
                </p>
                <p className="font-mono-tech mt-1 text-[11px] uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
                  Offline-ready
                </p>
              </div>
            </div>
          </div>

          {/* Right Visual Frame */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 shadow-xl shadow-black/5">
              <div className="relative aspect-[4/4.3] overflow-hidden rounded-2xl">
                <img
                  src={SITE_INFO.heroImage}
                  alt="Dar es Salaam — Altraware Technology"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A1735]/85 via-[#0A1735]/20 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-[#0A1735]/80 p-4 text-white backdrop-blur-md">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-emerald-300">
                      ● Dar es Salaam · Offline-first
                    </span>
                    <span className="font-mono-tech rounded-full bg-white/10 px-2 py-0.5 text-[10px]">
                      2G READY
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium leading-snug">
                    M-Pesa Daraja · Kiswahili UX · Written SLAs
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-white/75">
                    <span className="inline-flex items-center gap-1">
                      <WifiOff className="h-3 w-3 text-[#E0724A]" /> SQLite Sync
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3 text-emerald-400" /> PDPA 2022
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Globe className="h-3 w-3 text-sky-300" /> Next.js 16 + Flutter
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
