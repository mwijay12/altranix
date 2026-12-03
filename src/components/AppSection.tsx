"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Moon, Sun } from "lucide-react";
import { Rhythm } from "./Rhythm";
import { FilmGrain, BlueprintGrid } from "./TechTextures";
import { useApp } from "./Providers";
import { PROJECTS, TESTIMONIALS, SITE_INFO } from "@/data/altraware";
import styles from "./AppSection.module.css";

const CORE_PILLARS = [
  {
    index: "01",
    title: "Fast Websites",
    body: "High-converting landing pages & business portals engineered for Tanzanian 3G speed.",
    href: "/services#websites",
    cta: "From TSh 350,000 →",
  },
  {
    index: "02",
    title: "Offline-first Apps",
    body: "Operations, customer & Flutter apps that keep running without signal and sync cleanly.",
    href: "/services#apps",
    cta: "From TSh 800,000 →",
  },
  {
    index: "03",
    title: "Faida POS & CareTrack",
    body: "0.8s retail checkout, M-Pesa reconciliation, attendance SMS & school matrices.",
    href: "/platforms",
    cta: "Try live demos →",
  },
  {
    index: "04",
    title: "Fixed Scope & Ownership",
    body: "Written plan in Kiswahili or English, staff training, and 100% source code handover.",
    href: "/process",
    cta: "See 5-phase process →",
  },
];

const FLAGSHIP_IDS = ["faida-pos", "uaut-connect", "caretrack"];

export function AppSection() {
  const { currency, toggleCurrency, theme, toggleTheme, formatPrice } =
    useApp();
  const flagship = PROJECTS.filter((p) => FLAGSHIP_IDS.includes(p.id));
  const leadQuote = TESTIMONIALS[0];

  return (
    <main id="app" className={styles.main}>
      <FilmGrain opacity={0.035} />
      <BlueprintGrid />

      {/* Persistent sticky studio bar */}
      <div className={styles.stickyBar}>
        <div className={styles.stickyInner}>
          <Link href="#top" className={styles.stickyBrand}>
            <span className={styles.stickyLogoPlate}>
              <img
                src="/altraware-logo.png"
                alt="Altraware"
                width={32}
                height={23}
              />
            </span>
            <span>altraware</span>
          </Link>

          <nav className={styles.stickyNav} aria-label="Studio navigation">
            <Link href="/about">About</Link>
            <Link href="/services">Services</Link>
            <Link href="/platforms">Platforms</Link>
            <Link href="/impact">Impact</Link>
            <Link href="/pricing">Pricing</Link>
            <Link href="/process">Process</Link>
            <Link href="/contact">Contact</Link>
          </nav>

          <div className={styles.stickyActions}>
            <button
              type="button"
              onClick={toggleCurrency}
              aria-label="Toggle Currency TZS or USD"
              className={styles.pillControl}
            >
              {currency}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light or dark theme"
              className={styles.pillControl}
            >
              {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
            </button>
            <Link href="/contact" className={styles.stickyCta}>
              <span>Start project</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      <div className={styles.inner}>
        <div className={styles.container}>
          <div className={styles.labelRow}>
            <div className={styles.label}>
              The Altraware studio · Dar es Salaam · 6.7924° S
            </div>
            <span className={styles.studioMeta}>
              {SITE_INFO.hours} · BRELA Registered
            </span>
          </div>
        </div>

        <Rhythm className={styles.rhythm} />

        <div className={styles.container}>
          {/* 1. Studio Core & 4 Pillars */}
          <div className={styles.grid}>
            <div>
              <h2 className={styles.title}>
                ufundi wa dunia.
                <br />
                built for Tanzania.
              </h2>
              <p className={styles.leadSub}>
                Moving organisations off paper and scattered spreadsheets onto
                dependable offline-first software — rooted in Dar es Salaam.
              </p>
            </div>
            <div className={styles.features} id="features">
              {CORE_PILLARS.map((item) => (
                <article key={item.title} className={styles.featureArticle}>
                  <span className={styles.featureIndex}>{item.index}</span>
                  <h3 className={styles.featureTitle}>{item.title}</h3>
                  <p className={styles.featureText}>{item.body}</p>
                  <Link href={item.href} className={styles.featureLink}>
                    {item.cta}
                  </Link>
                </article>
              ))}
            </div>
          </div>

          {/* 2. Straightforward Showcase Split: Photo + 3 Flagship Platforms */}
          <section className={styles.showcaseBand}>
            <figure className={styles.mediaFigure}>
              <div className={styles.mediaFrame}>
                <img
                  src="/images/dar-studio-engineers.png"
                  alt="Altraware software engineers collaborating in Dar es Salaam"
                  loading="lazy"
                />
              </div>
              <figcaption className={styles.mediaCaption}>
                <span className={styles.mediaTag}>
                  DAR ES SALAAM · 6.7924° S · 39.2083° E
                </span>
                <span>
                  <Link href="/about" className="underline underline-offset-4">
                    Meet the founders →
                  </Link>
                </span>
              </figcaption>
            </figure>

            <div>
              <p className={styles.eyebrow}>• Kazi zetu · Production work</p>
              <h2 className={styles.bandTitle}>everything here is live.</h2>

              <div className={styles.workList}>
                {flagship.map((project, i) => (
                  <a
                    key={project.id}
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.workRow}
                  >
                    <span className={styles.workNum}>
                      {String(i + 1).padStart(3, "0")}
                    </span>
                    <div className={styles.workMain}>
                      <span className={styles.workName}>{project.title}</span>
                      <span className={styles.workMeta}>
                        {project.category} · {project.client}
                      </span>
                    </div>
                    <span className={styles.workArrow}>
                      Live <ArrowUpRight size={14} />
                    </span>
                  </a>
                ))}
              </div>

              <div className={styles.quickLinksRow}>
                <Link href="/impact" className={styles.inlineLink}>
                  All 11 live platforms →
                </Link>
                <Link href="/platforms" className={styles.inlineLink}>
                  Try Faida POS &amp; CareTrack demos →
                </Link>
              </div>
            </div>
          </section>

          {/* 3. Concise Closing Proof & Pricing Gateway */}
          <section className={styles.closingBand}>
            <div>
              <p className={styles.eyebrow}>• Athari · Client voice</p>
              <blockquote className={styles.quote}>
                “{leadQuote.quote}”
                <footer className={styles.quoteAuthor}>
                  {leadQuote.author} — {leadQuote.role}
                </footer>
              </blockquote>
            </div>

            <div className={styles.metricsCol}>
              <div className={styles.metricGrid}>
                <div>
                  <span className={styles.metricNum}>15+</span>
                  <p className={styles.metricLabel}>Deployments</p>
                </div>
                <div>
                  <span className={styles.metricNum}>99.9%</span>
                  <p className={styles.metricLabel}>Uptime SLA</p>
                </div>
                <div>
                  <span className={styles.metricNum}>
                    {formatPrice(350000, true)}
                  </span>
                  <p className={styles.metricLabel}>Websites from</p>
                </div>
              </div>

              <div className={styles.ctaRow}>
                <Link href="/pricing" className={styles.primaryBtn}>
                  <span>Pricing &amp; estimator</span>
                  <ArrowUpRight size={14} />
                </Link>
                <Link href="/contact" className={styles.secondaryBtn}>
                  Start a project
                </Link>
                <a
                  href={SITE_INFO.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.secondaryBtn}
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
