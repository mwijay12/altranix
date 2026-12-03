"use client";

import { usePathname } from "next/navigation";
import styles from "./RouteCurtain.module.css";

const titles: Record<string, [string, string]> = {
  "/": ["Nyumbani", "HOME"], "/about": ["Sisi", "THE STUDIO"],
  "/services": ["Huduma", "SERVICES"], "/platforms": ["Mifumo", "PLATFORMS"],
  "/impact": ["Kazi", "SELECTED WORK"], "/pricing": ["Bei", "PRICING"],
  "/process": ["Safari", "OUR PROCESS"], "/contact": ["Tuongee", "START A PROJECT"],
};

/** A non-blocking arrival curtain; the router remains responsible for navigation. */
export function RouteCurtain() {
  const pathname = usePathname();
  // Let the existing home intro tell its story without an overlay.
  if (pathname === "/" || pathname.startsWith("/admin") || pathname === "/portal") return null;
  const [word, label] = titles[pathname] ?? ["Altraware", "DIGITAL STUDIO"];
  return <div key={pathname} className={styles.curtain} aria-hidden="true">
    <svg className={styles.back} viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0H100V89Q50 111 0 89Z"/></svg>
    <svg className={styles.front} viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0H100V89Q50 111 0 89Z"/></svg>
    <div className={styles.label}><span>ALTRAWARE · {label}</span><strong>{word}<i>.</i></strong></div>
  </div>;
}
