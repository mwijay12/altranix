"use client";

import { ManagedImage } from "@/components/ManagedMedia";

import { TransitionLink as Link } from "./RouteCurtain";
import { usePathname } from "next/navigation";
import { Moon, Sun, ArrowUpRight } from "lucide-react";
import { useApp } from "./Providers";
import { MobileMenu } from "./MobileMenu";
import styles from "./Navbar.module.css";

const left = [
  { href: "/about", en: "About", sw: "Kuhusu" }, { href: "/services", en: "Services", sw: "Huduma" },
  { href: "/platforms", en: "Platforms", sw: "Mifumo" }, { href: "/impact", en: "Work", sw: "Kazi" },
];
const right = [ { href: "/pricing", en: "Pricing", sw: "Bei" }, { href: "/process", en: "Process", sw: "Mchakato" } ];

export function Navbar() {
  const pathname = usePathname();
  const { currency, toggleCurrency, theme, toggleTheme, lang, toggleLang } = useApp();
  const links = (items: typeof left) => items.map(item => <Link key={item.href} href={item.href} aria-current={pathname === item.href || pathname.startsWith(`${item.href}/`) ? "page" : undefined}>{lang === "SW" ? item.sw : item.en}</Link>);
  return <header className={styles.header}><div className={styles.inner}>
    <Link href="/#top" className={styles.brand} aria-label="Altraware home"><span><ManagedImage placementId="brand-logo" src="/altraware-logo.png" alt="" width="32" height="23"/></span><strong>altraware</strong></Link>
    <nav className={`${styles.pill} ${styles.desktop}`} aria-label="Primary navigation">{links(left)}{links(right)}</nav>
    <div className={styles.right}>
      <div className={`${styles.pill} ${styles.controls}`} aria-label="Display preferences"><button type="button" onClick={toggleCurrency} aria-label="Toggle currency TZS / USD">{currency}</button><button type="button" onClick={toggleLang} aria-label="Toggle language EN / SW">{lang}</button><button type="button" onClick={toggleTheme} aria-label="Toggle light or dark theme">{theme === "dark" ? <Sun size={15}/> : <Moon size={15}/>}</button></div>
      <Link href="/contact" className={styles.cta}>{lang === "SW" ? "Anza Mradi" : "Start project"}<ArrowUpRight size={14}/></Link>
      <MobileMenu pathname={pathname} extended />
    </div>
  </div></header>;
}
