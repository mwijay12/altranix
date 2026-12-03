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
    <header className="sticky top-0 z-50 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 text-[var(--ink-primary)] transition-opacity hover:opacity-80"
          onClick={() => setOpen(false)}
        >
          <span className="inline-flex items-center justify-center rounded-lg bg-[#F7F5F0] px-2 py-1 dark:ring-1 dark:ring-white/15">
            <img
              src="/altraware-logo.png"
              alt="Altraware Technology"
              width={32}
              height={23}
              className="h-5 w-auto object-contain"
            />
          </span>
          <span className="text-[15px] font-medium tracking-[-0.03em]">
            altraware
          </span>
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
                  "inline-flex min-h-[40px] items-center gap-2 rounded-full px-3.5 text-[13.5px] font-medium transition-colors duration-200",
                  active
                    ? "bg-[var(--bg-muted)] text-[var(--ink-primary)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                )}
              >
                {active && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#E84A27]"
                    aria-hidden="true"
                  />
                )}
                <span>{lang === "SW" ? item.labelSw : item.labelEn}</span>
              </Link>
            );
          })}
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center rounded-full border border-[var(--border-hairline)] p-0.5 sm:inline-flex">
            <button
              type="button"
              onClick={toggleCurrency}
              aria-label="Toggle Currency TZS / USD"
              className="font-mono-tech inline-flex min-h-[38px] items-center rounded-full px-3 text-xs text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)]"
            >
              {currency}
            </button>
            <span
              className="h-3.5 w-px bg-[var(--border-hairline)]"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Toggle Language EN / SW"
              className="font-mono-tech inline-flex min-h-[38px] items-center rounded-full px-3 text-xs text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)]"
            >
              {lang}
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light or dark theme"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--ink-primary)] transition-opacity hover:opacity-75"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <Link
            href="/contact"
            className="hidden min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--ink-primary)] px-4 text-xs font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-80 md:inline-flex"
          >
            <span>{lang === "SW" ? "Anza Mradi" : "Start project"}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Open Navigation Menu"
            aria-expanded={open}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--ink-primary)] lg:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 pb-6 pt-3 lg:hidden">
          <div className="divide-y divide-[var(--border-hairline)]">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center justify-between py-2.5 text-sm text-[var(--ink-primary)]"
            >
              <span>Home (WebGL Journey)</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-50" />
            </Link>
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex min-h-[44px] items-center justify-between py-2.5 text-sm",
                    active
                      ? "font-medium text-[#E84A27]"
                      : "text-[var(--ink-primary)]"
                  )}
                >
                  <span>{lang === "SW" ? item.labelSw : item.labelEn}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-50" />
                </Link>
              );
            })}
          </div>
          <div className="mt-4 flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={toggleCurrency}
              className="font-mono-tech min-h-[44px] rounded-full border border-[var(--border-hairline)] px-4 text-xs"
            >
              Currency: {currency}
            </button>
            <button
              type="button"
              onClick={toggleLang}
              className="font-mono-tech min-h-[44px] rounded-full border border-[var(--border-hairline)] px-4 text-xs"
            >
              Language: {lang}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
