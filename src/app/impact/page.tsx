"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, X, CheckCircle2, Quote } from "lucide-react";
import {
  PROJECTS,
  TESTIMONIALS,
  SECTORS,
  SUPPORT_PLANS,
  ProjectItem,
} from "@/data/altraware";
import { CtaBand } from "@/components/CtaBand";
import { FilmGrain, BlueprintGrid } from "@/components/TechTextures";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "All",
  "Business System",
  "Education",
  "E-commerce",
  "Web Platform",
  "Non-profit",
  "Food & Ordering",
  "Personal Portfolio",
  "Studio",
];

export default function ImpactPage() {
  const [category, setCategory] = useState("All");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  const visibleProjects =
    category === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === category);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border-hairline)]">
        <FilmGrain opacity={0.04} />
        <BlueprintGrid />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            Act III — Lasting Impact · Athari
          </p>
          <h1 className="font-serif-display mt-3 max-w-4xl text-5xl leading-[1.04] tracking-tight text-[var(--ink-primary)] sm:text-6xl">
            Software that stays,{" "}
            <span className="italic text-[var(--accent-terracotta)]">
              like a good jirani.
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-[var(--ink-secondary)]">
            Launch day is the middle of the story, not the end. We measure
            ourselves by systems still running years later — and clients who
            call us family.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { stat: "15+", label: "projects & platform deployments" },
              { stat: "99.9%", label: "average platform uptime" },
              { stat: "100%", label: "code ownership & written SLA" },
              { stat: "24/7", label: "dedicated client support availability" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
              >
                <p className="font-serif-display text-4xl text-[var(--ink-primary)]">
                  {item.stat}
                </p>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio Grid */}
      <section className="border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
                The portfolio — All Live Deployments
              </p>
              <h2 className="font-serif-display mt-2 text-4xl text-[var(--ink-primary)]">
                Everything here is <span className="italic">live.</span>
              </h2>
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                Websites, apps, and enterprise systems — in production, serving
                real users across Tanzania and beyond. Click any card to inspect
                full specifications.
              </p>
            </div>
          </div>

          {/* Filter pills */}
          <div className="mt-8 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-xs font-medium transition",
                  category === cat
                    ? "border-[#000000] bg-[#000000] text-white dark:border-[#e84a27] dark:bg-[#e84a27]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project) => (
              <div
                key={project.id}
                onClick={() => setSelectedProject(project)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    setSelectedProject(project);
                  }
                }}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition hover:-translate-y-1 hover:border-[var(--accent-terracotta)] hover:shadow-lg"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[var(--bg-muted)]">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute left-3 top-3 flex items-center gap-2">
                    <span className="font-mono-tech rounded-full bg-[#000000]/85 px-2.5 py-1 text-[11px] text-white">
                      {project.number}
                    </span>
                    {project.featured && (
                      <span className="font-mono-tech rounded-full bg-[#e84a27] px-2.5 py-1 text-[10px] font-semibold text-white">
                        FEATURED
                      </span>
                    )}
                  </div>
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="font-mono-tech absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-500/95 px-2.5 py-1 text-[10px] font-semibold uppercase text-white hover:bg-emerald-400"
                  >
                    LIVE <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                      {project.category} · {project.year}
                    </p>
                    <h3 className="mt-1.5 text-lg font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-terracotta)]">
                      {project.title}
                    </h3>
                    <p className="text-xs font-medium text-[var(--accent-terracotta)]">
                      {project.client}
                    </p>
                    <p className="mt-2 line-clamp-3 text-sm text-[var(--ink-secondary)]">
                      {project.summary}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-[var(--border-hairline)] pt-3">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.map((t) => (
                        <span
                          key={t}
                          className="font-mono-tech rounded-full bg-[var(--bg-canvas)] px-2.5 py-0.5 text-[10px] text-[var(--ink-secondary)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <p className="mt-3 text-xs font-semibold text-[var(--ink-primary)]">
                      View full details →
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Client Voices */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-muted)]/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            Sauti za Wateja · Client Voices
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.author}
                className="flex flex-col justify-between rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7"
              >
                <div>
                  <Quote className="h-6 w-6 text-[var(--accent-terracotta)]/50" />
                  <p className="font-serif-display mt-3 text-2xl leading-snug text-[var(--ink-primary)]">
                    “{t.quote}”
                  </p>
                </div>
                <div className="mt-6 flex items-center gap-3 border-t border-[var(--border-hairline)] pt-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#000000] font-semibold text-white">
                    {t.initials}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">
                      {t.author}
                    </p>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      {t.role}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sectors */}
      <section className="border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            Who we serve · Tunawahudumia
          </p>
          <h2 className="font-serif-display mt-2 text-4xl text-[var(--ink-primary)]">
            Sectors we <span className="italic">serve.</span>
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-[var(--ink-secondary)]">
            Small and medium businesses, schools, clinics, care centres, NGOs
            and contractors in Tanzania — with growing work for clients
            elsewhere in East Africa and internationally.
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {SECTORS.map((sec) => (
              <div
                key={sec.name}
                className="overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={sec.image}
                    alt={sec.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-serif-display text-2xl text-[var(--ink-primary)]">
                    {sec.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
                    {sec.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Support Plans Preview */}
          <div className="mt-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
                  Maintenance &amp; Support Plans — After Launch
                </p>
                <h3 className="font-serif-display mt-1 text-3xl text-[var(--ink-primary)]">
                  Support that stays.
                </h3>
              </div>
              <Link
                href="/pricing"
                className="text-sm font-semibold text-[var(--accent-terracotta)] hover:underline"
              >
                Compare with build pricing →
              </Link>
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {SUPPORT_PLANS.map((plan) => (
                <div
                  key={plan.id}
                  className={cn(
                    "rounded-2xl border p-6",
                    plan.popular
                      ? "border-[var(--accent-terracotta)] bg-[#000000] text-white"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                  )}
                >
                  <p className="font-mono-tech text-xs uppercase tracking-wider text-[#f59e0b]">
                    {plan.name}
                  </p>
                  <p className="font-serif-display mt-2 text-3xl">
                    {plan.priceLabel}
                  </p>
                  <ul className="mt-4 space-y-2 text-sm opacity-85">
                    {plan.features.map((f) => (
                      <li key={f}>• {f}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBand />

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[var(--accent-terracotta)]">
                  {selectedProject.number} · {selectedProject.category} ·{" "}
                  {selectedProject.year}
                </p>
                <h3 className="font-serif-display mt-1 text-3xl text-[var(--ink-primary)]">
                  {selectedProject.title}
                </h3>
                <p className="text-sm text-[var(--ink-secondary)]">
                  {selectedProject.client}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="rounded-full border border-[var(--border-hairline)] p-2 text-[var(--ink-primary)]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 aspect-[16/9] overflow-hidden rounded-2xl bg-[var(--bg-muted)]">
              <img
                src={selectedProject.image}
                alt={selectedProject.title}
                className="h-full w-full object-cover"
              />
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {selectedProject.summary}
            </p>

            <div className="mt-5 space-y-2">
              {selectedProject.highlights.map((h) => (
                <div
                  key={h}
                  className="flex items-center gap-2 text-sm text-[var(--ink-primary)]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-emerald)]" />
                  <span>{h}</span>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-5">
              <a
                href={selectedProject.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#000000] px-5 py-2.5 text-xs font-semibold text-white dark:bg-[#e84a27]"
              >
                Open Live Production Site <ArrowUpRight className="h-4 w-4" />
              </a>
              <Link
                href="/contact"
                className="text-xs font-semibold text-[var(--accent-terracotta)] hover:underline"
              >
                Build something similar →
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
