import React from "react";
import Link from "next/link";
import { SITE_INFO } from "@/data/altraware";
import { FilmGrain } from "./TechTextures";
import styles from "./RevealFooter.module.css";

export function RevealFooter() {
  return (
    <>
      <footer className={styles.footer}>
        <FilmGrain opacity={0.05} />

        <div className={styles.inner}>
          <div className={styles.invitation}>
            <div><p className={styles.invitationLabel}>HAVE SOMETHING IN MIND?</p><h2>Let’s make it useful.</h2><p>Start with an idea. We’ll find the right next step together.</p></div>
            <Link href="/contact" className={styles.invitationLink}>Start a project <span aria-hidden="true">↗</span></Link>
            <svg className={styles.invitationArt} viewBox="0 0 120 120" fill="none" aria-hidden="true"><circle cx="60" cy="60" r="47"/><circle cx="60" cy="60" r="27"/><path d="M13 60h94M60 13v94M27 27l66 66M93 27L27 93"/></svg>
          </div>
          <div className={styles.columns}>
            <div>
              <Link href="/" className={styles.brandLockup}>
                <span className={styles.logoPlate}>
                  <img
                    src="/altraware-logo.png"
                    alt="Altraware Technology"
                    width="28"
                    height="20"
                  />
                </span>
                <span className={styles.brandName}>altraware</span>
              </Link>
              <p className={styles.leadHeading}>
                Mizizi ya nyumbani. Ufundi wa dunia.
              </p>
              <span className={styles.statusLine}>
                <span className={styles.liveDot} aria-hidden="true" />
                <span>Dar es Salaam · 6.7924° S · 39.2083° E</span>
              </span>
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
                  <Link href="/impact">Selected work</Link>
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
                    Faida POS APK ↗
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
                <Link href="/admin">Workspace preview ↗</Link>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.legalRow}>
          <span>© {new Date().getFullYear()} Altraware Technology. All rights reserved.</span>
          <span>Made in Dar es Salaam</span>
        </div>

        <div className={styles.wordmarkWrap}>
          <img
            className={styles.wordmark}
            src="/altraware-wordmark.svg"
            alt="altraware"
            width="1480"
            height="155"
          />
        </div>
      </footer>
      <div id="download" />
    </>
  );
}
