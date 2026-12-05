"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import styles from "./SiteChrome.module.css";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  if (isHome || pathname === "/admin" || pathname.startsWith("/admin/") || pathname === "/portal" || pathname === "/app-preview") {
    return <>{children}</>;
  }

  return (
    <>
      <a className="skip" href="#main-content">Skip to content</a>
      <Navbar />
      <main id="main-content" tabIndex={-1} key={pathname} className={`relative z-[2] flex-1 bg-[var(--bg-canvas)] text-[var(--ink-primary)] ${styles.page}`}>
        {children}
      </main>
      <Footer />
    </>
  );
}
