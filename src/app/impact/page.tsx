"use client";

import { ManagedImage } from "@/components/ManagedMedia";

import { WorkAperture, WorkApertureMedia, WorkApertureMark } from "@/components/ui/scroll-choreography";
import React, { useEffect, useRef, useState } from "react";
import { DURATION, EASE_OUT, SPRING_SNAPPY, STAGGER } from "@/lib/motion";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { EditorialFrame, StaggerGroup, StaggerItem } from "@/components/ui/kinetic-primitives";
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
import { ScrollStatement } from "@/components/ScrollStatement";
import { ScrollHeading } from "@/components/ScrollHeading";
import { cn } from "@/lib/utils";
import { DiaText } from "@/components/ui/dia-text";
import styles from "./impact.module.css";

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
  const reduced = useReducedMotion();
  const [category, setCategory] = useState("All");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !selectedProject) return;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, [selectedProject]);

  const visibleProjects =
    category === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === category);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border-hairline)]">
        
        
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            Our work · Kazi zetu
          </p>
          <h1 className="font-serif-display mt-3 max-w-4xl text-5xl leading-[1.04] tracking-tight text-[var(--ink-primary)] sm:text-6xl">
            <span className="block"><DiaText text="Work made for" /></span><span className="block"><DiaText className="italic text-[var(--accent-terracotta)]" text="the people who use it." delay={0.12} /></span>
          </h1>
          <StaggerGroup delay={0.1}><StaggerItem distance={12}><p className="mt-5 max-w-2xl text-lg text-[var(--ink-secondary)]">
            A selection of websites, applications and systems built for different
            organisations and the people they serve.
          </p></StaggerItem></StaggerGroup>


        </div>
      </section>

      {/* Portfolio Grid */}
      <section className="border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
                The portfolio
              </p>
              <ScrollHeading first="A closer look" accent="at our work." className="font-serif-display mt-2 text-4xl text-[var(--ink-primary)]" />
              <p className="mt-2 text-base text-[var(--ink-secondary)]">
                Websites, apps and business systems made for different needs.
                Explore each project for its story
                and selected features.
              </p>
            </div>
          </div>

          {/* Filter pills */}
          <div className="mt-8 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <motion.button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={category === cat}
                whileTap={reduced ? undefined : { scale: .96 }}
                className={cn(
                  "relative isolate min-h-[44px] rounded-full border px-4 py-1.5 text-sm font-medium",
                  category === cat
                    ? "border-transparent text-white"
                    : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                )}
              >
                {category === cat && <motion.span aria-hidden="true" layoutId={reduced ? undefined : "impact-category-pill"} className={styles.categoryIndicator} transition={reduced ? { duration: 0 } : SPRING_SNAPPY}/>}<span className={styles.categoryLabel}>{cat}</span>
              </motion.button>
            ))}
          </div>

          <p className={styles.results} aria-live="polite">Showing {visibleProjects.length} {visibleProjects.length === 1 ? "project" : "projects"}</p>
          <div className={styles.projects}>
            <AnimatePresence mode="popLayout" initial={false}>
            {visibleProjects.map((project) => (
              <motion.article layout={!reduced} key={project.id} className={styles.project} initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? { opacity: 1 } : { opacity: 0, scale: .98 }} transition={reduced ? { duration: 0 } : { duration: DURATION.ui, ease: EASE_OUT }}>
                <WorkAperture className={styles.media}>
                  <WorkApertureMedia className={styles.imageFrame}><ManagedImage placementId={`project-${project.id}`} src={project.image} alt={`${project.title} — ${project.category} project by Altraware`} loading="lazy" decoding="async" className={styles.image} /></WorkApertureMedia>
                  <span className={styles.number}>{project.number} / {project.category}</span>
                  <WorkApertureMark className={styles.graphic}><svg viewBox="0 0 88 88" fill="none"><circle cx="44" cy="44" r="29"/><path d="M44 4v18M44 66v18M4 44h18M66 44h18M30 44h28M44 30v28"/></svg></WorkApertureMark>
                </WorkAperture>
                <StaggerGroup className={styles.projectBody}>
                  <StaggerItem><div><p className={styles.meta}>{project.category} · {project.year}</p><h3>{project.title}</h3><p className={styles.client}>{project.client}</p><p className={styles.summary}>{project.summary}</p></div></StaggerItem>
                  <StaggerItem><div className={styles.projectBottom}><div className={styles.tags}>{project.tags.slice(0,3).map(t => <span key={t}>{t}</span>)}</div><div className={styles.actions}><button type="button" onClick={() => setSelectedProject(project)}>Explore project <ArrowUpRight size={16}/></button><a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`Visit site: ${project.title}`}>Visit site <ArrowUpRight size={15}/></a></div></div></StaggerItem>
                </StaggerGroup>
              </motion.article>
            ))}
            </AnimatePresence>
          </div>
        </div>
      </section>

      <ScrollStatement eyebrow="THE WORK BEHIND THE WORK" number="03" lines={["Different ideas.", "Shared ambition.", "Made real."]} description="A closer look at the people and projects behind the things we build." />

      {/* Client Voices */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-muted)]/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            Sauti za Wateja · Client Voices
          </p>
          <StaggerGroup stagger={STAGGER.base} className="mt-8 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <StaggerItem
                key={t.author}
                className="flex h-full flex-col justify-between rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7"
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
                    <p className="text-base font-semibold text-[var(--ink-primary)]">
                      {t.author}
                    </p>
                    <p className="text-sm text-[var(--ink-secondary)]">
                      {t.role}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Sectors */}
      <section className="border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            Who we serve · Tunawahudumia
          </p>
          <h2 className="font-serif-display mt-2 text-4xl text-[var(--ink-primary)]">
            Sectors we <span className="italic">serve.</span>
          </h2>
          <p className="mt-3 max-w-2xl text-base text-[var(--ink-secondary)]">
            Small and medium businesses, schools, clinics, care centres, NGOs
            and contractors in Tanzania — with growing work for clients
            elsewhere in East Africa and internationally.
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {SECTORS.map((sec, sectorIndex) => (
              <div
                key={sec.name}
                className="overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
              >
                <EditorialFrame parallax className="aspect-[16/10]">
                  <ManagedImage placementId={`sector-${sectorIndex + 1}`}
                    src={sec.image}
                    alt={sec.name} loading="lazy" decoding="async"
                    className="h-full w-full object-cover"
                  />
                </EditorialFrame>
                <div className="p-5">
                  <h3 className="font-serif-display text-2xl text-[var(--ink-primary)]">
                    {sec.name}
                  </h3>
                  <p className="mt-1.5 text-base text-[var(--ink-secondary)]">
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
                <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
                  Maintenance &amp; Support Plans — After Launch
                </p>
                <h3 className="font-serif-display mt-1 text-3xl text-[var(--ink-primary)]">
                  Support that stays.
                </h3>
              </div>
              <Link
                href="/pricing"
                className="text-base font-semibold text-[var(--accent-terracotta)] hover:underline"
              >
                Compare with build pricing →
              </Link>
            </div>
            <StaggerGroup stagger={STAGGER.base} className="mt-6 grid gap-6 md:grid-cols-3">
              {SUPPORT_PLANS.map((plan) => (
                <StaggerItem
                  key={plan.id}
                  className={cn(
                    "h-full rounded-2xl border p-6",
                    plan.popular
                      ? `border-[var(--accent-terracotta)] bg-[#000000] text-white ${styles.popularPlan}`
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                  )}
                >
                  <p className="font-mono-tech text-sm uppercase tracking-wider text-[#f59e0b]">
                    {plan.name}
                  </p>
                  <p className="font-serif-display mt-2 text-3xl tabular-nums">
                    {plan.priceLabel}
                  </p>
                  <ul className="mt-4 space-y-2 text-base opacity-85">
                    {plan.features.map((f) => (
                      <li key={f}>• {f}</li>
                    ))}
                  </ul>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </section>

      <CtaBand />

      {/* Project Detail Modal */}
      {selectedProject && (
        <dialog ref={dialogRef} aria-labelledby="project-dialog-title" className={styles.dialog} onCancel={e => { e.preventDefault(); setSelectedProject(null); }} onClick={e => { if (e.target === e.currentTarget) setSelectedProject(null); }}>
          <div className={styles.dialogBody}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono-tech text-sm uppercase tracking-[0.14em] text-[var(--accent-terracotta)]">
                  {selectedProject.number} · {selectedProject.category} ·{" "}
                  {selectedProject.year}
                </p>
                <h3 id="project-dialog-title" className="font-serif-display mt-1 text-3xl text-[var(--ink-primary)]">
                  {selectedProject.title}
                </h3>
                <p className="text-base text-[var(--ink-secondary)]">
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
              <ManagedImage placementId={`project-${selectedProject.id}`}
                src={selectedProject.image}
                alt={selectedProject.title}
                className="h-full w-full object-contain"
              />
            </div>

            <p className="mt-5 text-base leading-relaxed text-[var(--ink-secondary)]">
              {selectedProject.summary}
            </p>

            <p className="font-mono-tech mt-6 text-sm uppercase tracking-wider text-[var(--accent-terracotta)]">What it includes</p>
            <div className="mt-3 space-y-2">
              {selectedProject.highlights.map((h) => (
                <div
                  key={h}
                  className="flex items-center gap-2 text-base text-[var(--ink-primary)]"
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
                className="inline-flex items-center gap-2 rounded-full bg-[#000000] px-5 py-2.5 text-sm font-semibold text-white dark:bg-[var(--accent-fill-on-white)]"
              >
                Open Live Production Site <ArrowUpRight className="h-4 w-4" />
              </a>
              <Link
                href="/contact"
                className="text-sm font-semibold text-[var(--accent-terracotta)] hover:underline"
              >
                Build something similar →
              </Link>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
