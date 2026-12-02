"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Quote } from "lucide-react";
import {
  PROJECTS,
  SERVICES,
  PROCESS_PHASES,
  TESTIMONIALS,
  SITE_INFO,
} from "@/data/altraware";
import { useApp } from "./Providers";

export function HomeSections() {
  const { formatPrice } = useApp();
  const featuredProjects = PROJECTS.filter((p) => p.featured);
  const leadTestimonial = TESTIMONIALS[0];

  return (
    <>
      {/* 01 — Mizizi · Roots */}
      <section className="border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
                01 — Mizizi · Roots
              </p>
              <h2 className="font-serif-display mt-3 text-4xl leading-tight tracking-tight text-[var(--ink-primary)] sm:text-5xl">
                Built in Tanzania,{" "}
                <span className="italic">for how Tanzania actually works.</span>
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
                Altraware Technology is a Tanzanian software company based in
                Dar es Salaam. We design and build websites, web and mobile
                apps, and management systems for small businesses, schools, care
                centres and NGOs. We combine local understanding — including
                mobile payments and Kiswahili — with modern engineering and
                practical, long-term support.
              </p>

              <div className="mt-8 grid grid-cols-3 gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                <div>
                  <p className="font-serif-display text-3xl text-[var(--ink-primary)]">
                    11
                  </p>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    In production
                  </p>
                </div>
                <div>
                  <p className="font-serif-display text-3xl text-[var(--ink-primary)]">
                    2
                  </p>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    Languages
                  </p>
                </div>
                <div>
                  <p className="font-serif-display text-3xl text-[var(--ink-primary)]">
                    2G
                  </p>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    Offline-ready
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)] underline decoration-[var(--accent-terracotta)] decoration-2 underline-offset-4 transition hover:text-[var(--accent-terracotta)]"
                >
                  <span>Read our full story</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
                <div className="relative aspect-[16/11] overflow-hidden rounded-2xl">
                  <img
                    src={SITE_INFO.streetImage}
                    alt="Dar es Salaam street — the businesses Altraware builds for"
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="font-mono-tech px-2 pb-1 pt-3 text-xs text-[var(--ink-secondary)]">
                  Dar es Salaam street — the businesses Altraware builds for
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 — Work · Kazi zetu */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-muted)]/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
                02 — Work
              </p>
              <h2 className="font-serif-display mt-3 text-4xl tracking-tight text-[var(--ink-primary)] sm:text-5xl">
                Kazi zetu. <span className="italic">All live.</span>
              </h2>
              <p className="mt-3 max-w-xl text-base text-[var(--ink-secondary)]">
                Retail OS, campus portals, sneaker stores, rental registries and
                community platforms. Every link below is in production today.
              </p>
            </div>
            <Link
              href="/impact"
              className="inline-flex items-center gap-2 self-start rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--ink-primary)] transition hover:border-[var(--accent-terracotta)]"
            >
              <span>All 11 platforms</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((project) => (
              <a
                key={project.id}
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition hover:-translate-y-1 hover:border-[var(--accent-terracotta)] hover:shadow-lg"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[var(--bg-muted)]">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="font-mono-tech absolute left-3 top-3 rounded-full bg-[#0A1735]/85 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
                    {project.number}
                  </span>
                  <span className="font-mono-tech absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-500/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                    Live <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                      {project.category} · {project.year}
                    </p>
                    <h3 className="mt-1.5 text-lg font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-terracotta)]">
                      {project.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--ink-secondary)]">
                      {project.summary}
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5 pt-3">
                    {project.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="font-mono-tech rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-0.5 text-[11px] text-[var(--ink-secondary)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 03 — Services · Tunachojenga */}
      <section className="border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
                03 — Services
              </p>
              <h2 className="font-serif-display mt-3 text-4xl tracking-tight text-[var(--ink-primary)] sm:text-5xl">
                Tunachojenga. <span className="italic">What we build.</span>
              </h2>
              <p className="mt-3 max-w-xl text-base text-[var(--ink-secondary)]">
                Three things, done properly. Every engagement starts with a
                written scope and an honest price — no discovery theatre.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 self-start rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--ink-primary)] transition hover:border-[var(--accent-terracotta)]"
            >
              <span>Full service detail</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {SERVICES.map((svc) => (
              <div
                key={svc.id}
                className="flex flex-col justify-between rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7 transition hover:border-[var(--accent-terracotta)]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-xs font-semibold text-[var(--accent-terracotta)]">
                      {svc.number}
                    </span>
                    <span className="font-mono-tech rounded-full bg-[var(--bg-muted)] px-2.5 py-1 text-[11px] text-[var(--ink-secondary)]">
                      {svc.timeline}
                    </span>
                  </div>
                  <h3 className="font-serif-display mt-4 text-3xl text-[var(--ink-primary)]">
                    {svc.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {svc.description}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {svc.tags.map((t) => (
                      <span
                        key={t}
                        className="font-mono-tech rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1 text-[10px] font-semibold tracking-wider text-[var(--ink-primary)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-[var(--border-hairline)] pt-5">
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-[var(--ink-secondary)]">
                      Starting from
                    </span>
                    <span className="font-mono-tech text-lg font-bold text-[var(--ink-primary)]">
                      {formatPrice(svc.startingPriceTzs)}
                    </span>
                  </div>
                  <Link
                    href={`/services#${svc.id}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--ink-primary)] transition hover:bg-[var(--ink-primary)] hover:text-[var(--bg-canvas)]"
                    aria-label={`Explore ${svc.title}`}
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 04 — How we build · Mchakato */}
      <section className="border-b border-[var(--border-hairline)] bg-[#0A1735] text-[#F5F2EB]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#E0724A]">
                04 — How we build
              </p>
              <h2 className="font-serif-display mt-3 text-4xl tracking-tight sm:text-5xl">
                Mchakato. <span className="italic">No guesswork.</span>
              </h2>
              <p className="mt-3 max-w-xl text-base text-white/75">
                Written scope, fixed price, working software at every phase.
              </p>
            </div>
            <Link
              href="/process"
              className="inline-flex items-center gap-2 self-start rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-[#E0724A]"
            >
              <span>Walk the 5 phases</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PROCESS_PHASES.map((phase) => (
              <div
                key={phase.number}
                className="flex flex-col justify-between rounded-2xl border border-white/12 bg-white/5 p-5"
              >
                <div>
                  <span className="font-mono-tech text-xs text-[#E0724A]">
                    {phase.number} · {phase.week}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-white">
                    {phase.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">
                    {phase.summary}
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
                  {phase.deliverables.map((d) => (
                    <span
                      key={d}
                      className="font-mono-tech rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/80"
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

      {/* 05 — Athari · Impact */}
      <section>
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl">
                  <img
                    src={SITE_INFO.communityImage}
                    alt="Tanzanian business owners using systems built by Altraware"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="mt-3 flex items-center gap-3 px-2 pb-1">
                  <img
                    src={leadTestimonial.image}
                    alt={leadTestimonial.author}
                    className="h-11 w-11 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">
                      {leadTestimonial.author}
                    </p>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      {leadTestimonial.role}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
                05 — Athari · Impact
              </p>
              <Quote className="mt-5 h-8 w-8 text-[var(--accent-terracotta)]/50" />
              <blockquote className="font-serif-display mt-3 text-3xl leading-snug text-[var(--ink-primary)] sm:text-4xl">
                “{leadTestimonial.quote}”
              </blockquote>

              <div className="mt-10 grid grid-cols-3 gap-6 border-t border-[var(--border-hairline)] pt-8">
                <div>
                  <p className="font-serif-display text-4xl text-[var(--ink-primary)]">
                    15+
                  </p>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    projects &amp; platform deployments
                  </p>
                </div>
                <div>
                  <p className="font-serif-display text-4xl text-[var(--ink-primary)]">
                    99.9%
                  </p>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    average platform uptime
                  </p>
                </div>
                <div>
                  <p className="font-serif-display text-4xl text-[var(--ink-primary)]">
                    100%
                  </p>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    code ownership &amp; written SLA
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
