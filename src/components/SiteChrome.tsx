"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  if (isHome || pathname === "/admin") {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      <main className="relative z-[2] flex-1 bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
        {children}
      </main>
      <Footer />
    </>
  );
}
