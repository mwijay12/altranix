"use client";

import { ManagedImage } from "@/components/ManagedMedia";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MobileMenu } from "./MobileMenu";
import { ThemeControl } from "./ThemeControl";
import { useApp } from "./Providers";
import styles from "./HomeMobileHeader.module.css";

/** One shared navigation for the mobile journey and the content below it. */
export function HomeMobileHeader() {
  const [inStudio, setInStudio] = useState(false);
  const { theme } = useApp();
  useEffect(() => {
    const studio = document.getElementById("app");
    if (!studio) return;
    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setInStudio(studio.getBoundingClientRect().top <= 72);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); if (frame) cancelAnimationFrame(frame); };
  }, []);
  const light = inStudio && theme === "light";
  return <header className={`${styles.header} ${light ? styles.light : ""} ${inStudio ? styles.inStudio : ""}`}>
    <Link href="/#top" className={styles.brand} aria-label="Altraware home"><span className={styles.logo}><ManagedImage placementId="brand-logo" src="/altraware-logo.png" alt="" width="34" height="25"/></span><span className={styles.wordmark}>altraware</span></Link>
    <div className={styles.actions}>
      <ThemeControl />
      {inStudio && <Link href="/contact" className={styles.cta}>Start project <ArrowUpRight size={14}/></Link>}
      <MobileMenu pathname="/" extended iconOnly />
    </div>
  </header>;
}
