
import { ManagedImage } from "@/components/ManagedMedia";
import React, { type Ref } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ThemeControl } from "./ThemeControl";
import styles from "./JourneyHeader.module.css";

export function JourneyHeader({ ref }: { ref: Ref<HTMLElement> }) {
  return (
    <header ref={ref} className={styles.header} inert>
      <nav className={styles.navPill} aria-label="Primary navigation">
        <Link href="/about" className={styles.hideMobile}>
          About
        </Link>
        <Link href="/services">Services</Link>
        <Link href="/platforms">Platforms</Link>
        <Link href="/impact">Work</Link>
      </nav>

      <a className={styles.brand} href="#top" aria-label="Altraware home">
        <span className={styles.logoPlate}>
          <ManagedImage placementId="brand-logo"
            src="/altraware-logo.png"
            alt="Altraware"
            width="36"
            height="26"
          />
        </span>
        <span className={styles.brandText}>altraware</span>
      </a>

      <div className={styles.rightCluster}>
        <ThemeControl />
        <nav className={`${styles.navPill} ${styles.hideMobile}`} aria-label="Engagement links">
          <Link href="/pricing">Pricing</Link>
          <Link href="/process">Process</Link>
        </nav>
        <Link href="/contact" className={styles.ctaPill}>
          <span>Start project</span>
          <ArrowUpRight size={14} />
        </Link>
      </div>
    </header>
  );
}
