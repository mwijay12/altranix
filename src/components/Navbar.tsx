"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Moon, Sun, ArrowUpRight } from "lucide-react";
import { useApp } from "./Providers";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/about", labelEn: "About", labelSw: "Kuhusu" },
  { href: "/services", labelEn: "Services", labelSw: "Huduma" },
  { href: "/platforms", labelEn: "Platforms", labelSw: "Mifumo" },
  { href: "/impact", labelEn: "Impact", labelSw: "Kazi" },
  { href: "/pricing", labelEn: "Pricing", labelSw: "Bei" },
  { href: "/process", labelEn: "Process", labelSw: "Mchakato" },
  { href: "/contact", labelEn: "Contact", labelSw: "Wasiliana" },
];

export function Navbar() {
  const pathname = usePathname();
  const { currency, toggleCurrency, theme, toggleTheme, lang, toggleLang } =
    useApp();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-3 text-[var(--ink-primary)] hover:opacity-75 transition"
          onClick={() => setOpen(false)}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-black p-1.5 dark:bg-white/10">
            <img
              src="/altraware-mark.svg"
              alt="Altraware"
              className="h-full w-full object-contain"
            />
          </span>
          <span className="text-sm tracking-[-0.03em]">altraware</span>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-sm transition-colors",
                  active
                    ? "bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                )}
              >
                {lang === "SW" ? item.labelSw : item.labelEn}
              </Link>
            );
          })}
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleCurrency}
            aria-label="Toggle Currency TZS / USD"
            className="font-mono-tech hidden rounded-full border border-black/15 px-2.5 py-1 text-xs dark:border-white/15 sm:inline-flex"
          >
            {currency}
          </button>
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Toggle Language EN / SW"
            className="font-mono-tech hidden rounded-full border border-black/15 px-2.5 py-1 text-xs dark:border-white/15 sm:inline-flex"
          >
            {lang}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light or dark theme"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/15 dark:border-white/15"
          >
            {theme === "dark" ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>

          <Link
            href="/contact"
            className="hidden items-center gap-1 rounded-full bg-[var(--ink-primary)] px-4 py-1.5 text-xs text-[var(--bg-canvas)] transition hover:opacity-75 md:inline-flex"
          >
            <span>{lang === "SW" ? "Anza Mradi" : "Start project"}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Open Navigation Menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/15 dark:border-white/15 lg:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 pb-6 pt-4 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="border border-black/15 px-4 py-3 text-sm dark:border-white/15"
            >
              Home (Journey)
            </Link>
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "border border-black/15 px-4 py-3 text-sm dark:border-white/15",
                  pathname === item.href &&
                    "bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                )}
              >
                {lang === "SW" ? item.labelSw : item.labelEn}
              </Link>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={toggleCurrency}
              className="font-mono-tech rounded-full border border-black/20 px-3 py-1 text-xs dark:border-white/20"
            >
              {currency}
            </button>
            <button
              type="button"
              onClick={toggleLang}
              className="font-mono-tech rounded-full border border-black/20 px-3 py-1 text-xs dark:border-white/20"
            >
              {lang}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
