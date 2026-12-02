import React, { type Ref } from "react";
import Link from "next/link";
import styles from "./JourneyHeader.module.css";

export function JourneyHeader({ ref }: { ref: Ref<HTMLElement> }) {
  return (
    <header ref={ref} className={styles.header} inert>
      <nav className={styles.nav} aria-label="Primary navigation">
        <Link href="/services">Services</Link>
        <Link href="/platforms">Platforms</Link>
        <Link href="/impact">Work</Link>
      </nav>
      <a className={styles.brand} href="#top" aria-label="Altraware home">
        <img src="/altraware-mark.svg" alt="" width="42" height="30" />
      </a>
      <div className={styles.rightNav}>
        <Link href="/pricing" className={styles.hideMobile}>
          Pricing
        </Link>
        <Link href="/contact">Start project ↗</Link>
      </div>
    </header>
  );
}
