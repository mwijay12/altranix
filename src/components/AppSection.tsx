"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Moon, Sun } from "lucide-react";
import { Rhythm } from "./Rhythm";
import {
  FilmGrain,
  BlueprintGrid,
  OfflineSyncTopologySvg,
  TelemetryPulseSvg,
} from "./TechTextures";
import { useApp } from "./Providers";
import {
  PROJECTS,
  SERVICES,
  PACKAGES,
  TESTIMONIALS,
  SITE_INFO,
} from "@/data/altraware";
import styles from "./AppSection.module.css";

const CORE_PILLARS = [
  {
    index: "01",
    title: "Fast Websites",
    body: "Be found, be contacted, be trusted. Landing pages to full business sites with booking, catalogues and WhatsApp — optimised to load under 2 seconds on Tanzanian 3G networks.",
    href: "/services#websites",
    cta: "From TSh 350,000 →",
  },
  {
    index: "02",
    title: "Offline-first Apps",
    body: "Digitise the clipboard and put your business in your customer’s pocket. Operations, customer and Flutter apps that keep working when the network drops and sync cleanly when back.",
    href: "/services#apps",
    cta: "From TSh 800,000 →",
  },
  {
    index: "03",
    title: "Faida POS & CareTrack",
    body: "Purpose-built systems running your whole operation — 0.8s retail checkout, stock alarms, M-Pesa reconciliation, care-centre attendance and NECTA school matrices.",
    href: "/platforms",
    cta: "Try interactive demos →",
  },
  {
    index: "04",
    title: "Support that stays",
    body: "Every project starts with a written scope in Kiswahili or English, fixed pricing, staff training, and full source code handover — backed by daily backups and WhatsApp SLA.",
    href: "/process",
    cta: "Walk the 5 phases →",
  },
];

export function AppSection() {
  const { currency, toggleCurrency, theme, toggleTheme, formatPrice } =
    useApp();
  const [quoteIdx, setQuoteIdx] = useState(0);
  const featured = PROJECTS.filter((p) => p.featured);
  const activeQuote = TESTIMONIALS[quoteIdx] ?? TESTIMONIALS[0];

  return (
    <main id="app" className={styles.main}>
      <FilmGrain opacity={0.035} />
      <BlueprintGrid />

      {/* Persistent sticky studio navigation for desktop & mobile */}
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
          <div className={styles.grid}>
            <div>
              <h2 className={styles.title}>
                ufundi wa dunia.
                <br />
                built for Tanzania.
              </h2>
              <p className={styles.leadSub}>
                We help organisations move from paper, spreadsheets and
                scattered tools to reliable offline-first systems — rooted in
                Dar es Salaam.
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

          {/* Studio Visual Diptych */}
          <section className={styles.diptychBand}>
            <div className={styles.diptychGrid}>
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
                    01 / STUDIO · 6.7924° S · 39.2083° E
                  </span>
                  <span>
                    Handwritten scope to production Next.js &amp; Flutter code.
                  </span>
                </figcaption>
              </figure>

              <figure className={styles.mediaFigure}>
                <div
                  className={`${styles.mediaFrame} ${styles.mediaFrameTall}`}
                >
                  <img
                    src="/images/dar-retail-pos.png"
                    alt="Faida POS offline retail checkout in Tanzania"
                    loading="lazy"
                  />
                </div>
                <figcaption className={styles.mediaCaption}>
                  <span className={styles.mediaTag}>
                    02 / FIELD · FAIDA POS
                  </span>
                  <span>
                    0.8s offline retail checkout &amp; M-Pesa STK Push.
                  </span>
                </figcaption>
              </figure>
            </div>
          </section>

          {/* Obsidian Architecture Topology Band */}
          <section className={styles.obsidianBand}>
            <FilmGrain opacity={0.055} />
            <div className={styles.obsidianInner}>
              <div className={styles.topologyHeader}>
                <div>
                  <p className={styles.obsidianEyebrow}>
                    Architecture · 2G &amp; Offline Resilience
                  </p>
                  <h3 className={styles.topologyTitle}>
                    built for real Tanzanian connectivity.
                  </h3>
                </div>
                <TelemetryPulseSvg className={styles.pulseSvg} />
              </div>

              <OfflineSyncTopologySvg className={styles.topologySvg} />

              <div className={styles.telemetryStrip}>
                <div>
                  <p className={styles.telemetryStat}>0.8s</p>
                  <p className={styles.telemetryLabel}>
                    Local SQLite POS checkout write
                  </p>
                </div>
                <div>
                  <p className={styles.telemetryStat}>2G</p>
                  <p className={styles.telemetryLabel}>
                    Delta cloud sync when signal returns
                  </p>
                </div>
                <div>
                  <p className={styles.telemetryStat}>18%</p>
                  <p className={styles.telemetryLabel}>
                    Automated TRA VAT &amp; EFD tally
                  </p>
                </div>
                <div>
                  <p className={styles.telemetryStat}>100%</p>
                  <p className={styles.telemetryLabel}>
                    PDPA 2022 encrypted &amp; code-owned
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Live Work Index */}
          <section className={styles.editorialBand}>
            <div className={styles.bandHeader}>
              <div>
                <p className={styles.eyebrow}>
                  • Kazi zetu · Selected live work
                </p>
                <h2 className={styles.bandTitle}>everything here is live.</h2>
              </div>
              <Link href="/impact" className={styles.bandAction}>
                All 11 platforms →
              </Link>
            </div>

            <div className={styles.workList}>
              {featured.map((project) => (
                <a
                  key={project.id}
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.workRow}
                >
                  <span className={styles.workNum}>{project.number}</span>
                  <span className={styles.workName}>{project.title}</span>
                  <span className={styles.workCat}>{project.category}</span>
                  <span className={styles.workClient}>{project.client}</span>
                  <span className={styles.workArrow}>
                    Live <ArrowUpRight size={14} />
                  </span>
                </a>
              ))}
            </div>
          </section>

          {/* Transparent Pricing Strip */}
          <section className={styles.editorialBand}>
            <div className={styles.bandHeader}>
              <div>
                <p className={styles.eyebrow}>• Fixed packages · {currency}</p>
                <h2 className={styles.bandTitle}>transparent pricing.</h2>
              </div>
              <Link href="/pricing" className={styles.bandAction}>
                Open instant estimator →
              </Link>
            </div>

            <div className={styles.pricingGrid}>
              {PACKAGES.websites.map((pkg, idx) => {
                const isFeatured = idx === 1;
                return (
                  <div
                    key={pkg.id}
                    className={
                      isFeatured
                        ? `${styles.pricingCol} ${styles.pricingColFeatured}`
                        : styles.pricingCol
                    }
                  >
                    <p className={styles.pricingAudience}>{pkg.audience}</p>
                    <h3 className={styles.pricingName}>{pkg.name}</h3>
                    <p className={styles.pricingPrice}>
                      {formatPrice(pkg.priceTzs)}
                    </p>
                    <p className={styles.pricingDesc}>{pkg.description}</p>
                    <Link
                      href={`/contact?package=${pkg.id}`}
                      className={
                        isFeatured
                          ? styles.pricingFeaturedBtn
                          : styles.pricingLink
                      }
                    >
                      {pkg.cta} ↗
                    </Link>
                  </div>
                );
              })}
            </div>

            <div className={styles.serviceStrip}>
              {SERVICES.map((svc) => (
                <Link
                  key={svc.id}
                  href={`/services#${svc.id}`}
                  className={styles.serviceStripItem}
                >
                  <span>
                    {svc.number} — {svc.title}
                  </span>
                  <strong>From {formatPrice(svc.startingPriceTzs)}</strong>
                </Link>
              ))}
            </div>
          </section>

          {/* Athari / Client Voice */}
          <section className={styles.editorialBand}>
            <p className={styles.eyebrow}>• Athari · Client voice</p>
            <div className={styles.impactGrid}>
              <div>
                <blockquote className={styles.quote}>
                  “{activeQuote.quote}”
                  <footer className={styles.quoteAuthor}>
                    {activeQuote.author} — {activeQuote.role}
                  </footer>
                </blockquote>

                <div
                  className={styles.quoteTabs}
                  role="tablist"
                  aria-label="Client testimonials"
                >
                  {TESTIMONIALS.map((item, idx) => (
                    <button
                      key={item.author}
                      type="button"
                      role="tab"
                      aria-selected={idx === quoteIdx}
                      onClick={() => setQuoteIdx(idx)}
                      className={
                        idx === quoteIdx
                          ? `${styles.quoteTab} ${styles.quoteTabActive}`
                          : styles.quoteTab
                      }
                    >
                      {item.author}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.metricsCol}>
                <div className={styles.metricRow}>
                  <span>15+</span>
                  <p>projects &amp; platform deployments</p>
                </div>
                <div className={styles.metricRow}>
                  <span>99.9%</span>
                  <p>average platform uptime</p>
                </div>
                <div className={styles.metricRow}>
                  <span>100%</span>
                  <p>code ownership &amp; written SLA</p>
                </div>
                <div className={styles.ctaRow}>
                  <Link href="/contact" className={styles.primaryBtn}>
                    Start your project →
                  </Link>
                  <a
                    href={SITE_INFO.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.secondaryBtn}
                  >
                    WhatsApp {SITE_INFO.phone}
                  </a>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
