"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Moon, Sun, ArrowUpRight } from "lucide-react";
import { useApp } from "./Providers";
import { SITE_INFO } from "@/data/altraware";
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
    <header className="sticky top-0 z-50 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-3 text-[var(--ink-primary)]"
          onClick={() => setOpen(false)}
        >
          <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[#0A1735] p-1">
            <img
              src={SITE_INFO.logoUrl}
              alt="Altraware Technology"
              className="h-full w-full object-contain"
            />
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight">
              Altraware Technology
            </span>
            <span className="font-mono-tech block text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
              Dar es Salaam · {SITE_INFO.founded}
            </span>
          </div>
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
                  "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]"
                )}
              >
                {lang === "SW" ? item.labelSw : item.labelEn}
              </Link>
            );
          })}
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {/* Currency */}
          <button
            type="button"
            onClick={toggleCurrency}
            aria-label="Toggle Currency TZS / USD"
            className="font-mono-tech hidden items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition hover:border-[var(--accent-terracotta)] sm:inline-flex"
          >
            <span
              className={
                currency === "TZS"
                  ? "text-[var(--accent-terracotta)] font-bold"
                  : "opacity-50"
              }
            >
              TZS
            </span>
            <span className="opacity-30">/</span>
            <span
              className={
                currency === "USD"
                  ? "text-[var(--accent-terracotta)] font-bold"
                  : "opacity-50"
              }
            >
              USD
            </span>
          </button>

          {/* Lang */}
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Toggle Language EN / SW"
            className="font-mono-tech hidden items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition hover:border-[var(--accent-terracotta)] sm:inline-flex"
          >
            <span
              className={
                lang === "EN"
                  ? "text-[var(--accent-terracotta)] font-bold"
                  : "opacity-50"
              }
            >
              EN
            </span>
            <span className="opacity-30">/</span>
            <span
              className={
                lang === "SW"
                  ? "text-[var(--accent-terracotta)] font-bold"
                  : "opacity-50"
              }
            >
              SW
            </span>
          </button>

          {/* Theme */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light or dark theme"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition hover:border-[var(--accent-terracotta)]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {/* Primary CTA */}
          <Link
            href="/contact"
            className="hidden items-center gap-1.5 rounded-full bg-[#C85A32] px-4 py-2 text-xs font-semibold tracking-wide text-white transition hover:bg-[#b04d28] md:inline-flex"
          >
            <span>{lang === "SW" ? "Anza Mradi" : "Let’s Go"}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Open Navigation Menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] lg:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 pb-6 pt-4 lg:hidden">
          <p className="font-mono-tech mb-3 text-[11px] uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
            Navigation — Menyu
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className={cn(
                "rounded-xl border border-[var(--border-hairline)] px-4 py-3 text-sm font-medium",
                pathname === "/"
                  ? "bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                  : "bg-[var(--bg-surface)] text-[var(--ink-primary)]"
              )}
            >
              {lang === "SW" ? "Nyumbani" : "Home"}
            </Link>
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-xl border border-[var(--border-hairline)] px-4 py-3 text-sm font-medium",
                    active
                      ? "bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                      : "bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                  )}
                >
                  {lang === "SW" ? item.labelSw : item.labelEn}
                </Link>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleCurrency}
                className="font-mono-tech rounded-full border border-[var(--border-hairline)] px-3 py-1 text-xs font-medium"
              >
                Sarafu: {currency}
              </button>
              <button
                type="button"
                onClick={toggleLang}
                className="font-mono-tech rounded-full border border-[var(--border-hairline)] px-3 py-1 text-xs font-medium"
              >
                Lugha: {lang}
              </button>
            </div>
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1 rounded-full bg-[#C85A32] px-4 py-1.5 text-xs font-semibold text-white"
            >
              Start a project →
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
