import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE_INFO } from "@/data/altraware";
import { FilmGrain } from "./TechTextures";
import styles from "./RevealFooter.module.css";

export function RevealFooter() {
  return (
    <>
      <footer className={styles.footer}>
        <FilmGrain opacity={0.055} />

        <div className={styles.inner}>
          {/* Top Brand & Coordinates Bar */}
          <div className={styles.topBar}>
            <Link href="#top" className={styles.brandLockup}>
              <span className={styles.logoPlate}>
                <img
                  src="/altraware-logo.png"
                  alt="Altraware Technology"
                  width="34"
                  height="24"
                />
              </span>
              <span className={styles.brandName}>altraware</span>
            </Link>

            <span className={styles.statusLine}>
              <span className={styles.liveDot} aria-hidden="true" />
              <span>Dar es Salaam, Tanzania · 6.7924° S · 39.2083° E</span>
            </span>
          </div>

          {/* Structured Editorial Grid */}
          <div className={styles.columns}>
            <div>
              <p className={styles.leadHeading}>
                Mizizi ya nyumbani.
                <br />
                Ufundi wa dunia.
              </p>
              <p className={styles.leadBody}>
                Custom websites, offline-first Flutter &amp; web apps, and
                purpose-built platforms engineered for Tanzanian businesses,
                schools, and care centres.
              </p>
              <div className={styles.ctaGroup}>
                <Link href="/contact" className={styles.primaryCta}>
                  <span>Start a project</span>
                  <ArrowUpRight size={14} />
                </Link>
                <a
                  href={SITE_INFO.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.ghostCta}
                >
                  WhatsApp {SITE_INFO.phone}
                </a>
              </div>
            </div>

            <nav aria-label="Footer explore">
              <p className={styles.colHeading}>Explore</p>
              <ul className={styles.colList}>
                <li>
                  <Link href="/about">About the studio</Link>
                </li>
                <li>
                  <Link href="/services">Services &amp; craft</Link>
                </li>
                <li>
                  <Link href="/platforms">Faida POS &amp; CareTrack</Link>
                </li>
                <li>
                  <Link href="/impact">Impact (11 live platforms)</Link>
                </li>
              </ul>
            </nav>

            <nav aria-label="Footer engagement">
              <p className={styles.colHeading}>Engagement</p>
              <ul className={styles.colList}>
                <li>
                  <Link href="/pricing">Pricing &amp; estimator</Link>
                </li>
                <li>
                  <Link href="/process">5-Phase delivery</Link>
                </li>
                <li>
                  <Link href="/contact">Project brief</Link>
                </li>
                <li>
                  <a
                    href="https://github.com/mwijay12/faida-pos-releases/releases/download/Faida/faida.pos.apk"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Faida POS Android APK ↗
                  </a>
                </li>
              </ul>
            </nav>

            <div>
              <p className={styles.colHeading}>Studio</p>
              <div className={styles.colList}>
                <a href={`mailto:${SITE_INFO.email}`}>{SITE_INFO.email}</a>
                <a href={`tel:${SITE_INFO.phone.replace(/\s+/g, "")}`}>
                  {SITE_INFO.phone}
                </a>
                <span className={styles.metaText}>{SITE_INFO.hours}</span>
                <span className={styles.metaText}>
                  BRELA Registered · PDPA 2022
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.legalRow}>
          <span>© 2026 Altraware Technology. All rights reserved.</span>
          <span>100% Source Code Ownership · Written SLA</span>
        </div>

        <div className={styles.wordmarkWrap}>
          <img
            className={styles.wordmark}
            src="/altraware-wordmark.svg"
            alt="altraware"
            width="1480"
            height="250"
          />
        </div>
      </footer>
      <div id="download" />
    </>
  );
}
