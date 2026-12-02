import React from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { SITE_INFO } from "@/data/altraware";

export function CtaBand({
  eyebrow = "06 — Start",
  title = "Tutengeneze.",
  subtitle = "One conversation. Zero pressure. A written plan and an honest price within days — in Kiswahili or English.",
}: {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
}) {
  return (
    <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-muted)]/60">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 sm:p-12 lg:flex lg:items-center lg:justify-between lg:gap-12">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
              {eyebrow}
            </p>
            <h2 className="font-serif-display mt-3 text-4xl tracking-tight text-[var(--ink-primary)] sm:text-5xl">
              {title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
              {subtitle}
            </p>
            <p className="font-mono-tech mt-3 text-xs text-[var(--ink-secondary)]">
              ● Replies within one working day · {SITE_INFO.hours}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 lg:mt-0 lg:shrink-0">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-[#0A1735] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#132652] dark:bg-[#C85A32] dark:hover:bg-[#b04d28]"
            >
              <span>Start a project</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={SITE_INFO.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-6 py-3.5 text-sm font-semibold text-[var(--ink-primary)] transition hover:border-emerald-600"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              <span>WhatsApp us</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
