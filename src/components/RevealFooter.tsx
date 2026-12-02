import React from "react";
import Link from "next/link";
import { SITE_INFO } from "@/data/altraware";
import { FilmGrain } from "./TechTextures";
import styles from "./RevealFooter.module.css";

export function RevealFooter() {
  return (
    <>
      <footer className={styles.footer}>
        <FilmGrain opacity={0.07} />
        <div className={styles.inner}>
          <div className={styles.top}>
            <p>
              Mizizi ya nyumbani.
              <br />
              Ufundi wa dunia.
            </p>
            <img
              className={styles.mark}
              src="/altraware-logo.png"
              alt="Altraware Technology"
              width="46"
              height="33"
            />
            <p className={styles.end}>
              © 2026 Altraware Technology
              <br />
              Dar es Salaam, Tanzania
            </p>
          </div>

          <nav className={styles.links} aria-label="Footer navigation">
            <Link href="/about">About</Link>
            <Link href="/services">Services</Link>
            <Link href="/platforms">Platforms</Link>
            <Link href="/impact">Impact (11 live)</Link>
            <Link href="/pricing">Pricing</Link>
            <Link href="/process">Process</Link>
            <Link href="/contact">Contact</Link>
            <a href={SITE_INFO.whatsappUrl} target="_blank" rel="noreferrer">
              WhatsApp {SITE_INFO.phone} ↗
            </a>
          </nav>
        </div>

        <img
          className={styles.wordmark}
          src="/altraware-wordmark.svg"
          alt="altraware"
          width="1480"
          height="340"
        />
      </footer>
      <div id="download" />
    </>
  );
}
