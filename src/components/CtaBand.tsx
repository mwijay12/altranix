import React from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { SITE_INFO } from "@/data/altraware";

export function CtaBand({
  eyebrow = "• Start",
  title = "tutengeneze.",
  subtitle = "One conversation. Zero pressure. A written plan and an honest price within days — in Kiswahili or English.",
}: {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
}) {
  return (
    <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-10 border-t border-[var(--border-hairline)] pt-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm text-[var(--ink-secondary)]">{eyebrow}</p>
            <h2 className="font-serif-display mt-3 text-5xl tracking-[-0.04em] text-[var(--ink-primary)] sm:text-6xl">
              {title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
              {subtitle}
            </p>
            <p className="font-mono-tech mt-3 text-sm text-[var(--ink-secondary)]">
              Replies within one working day · {SITE_INFO.hours}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-fill-on-white)] px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-[var(--accent-fill-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e84a27]"
            >
              <span>Start a project</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={SITE_INFO.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] px-6 py-3.5 text-base text-[var(--ink-primary)] transition hover:opacity-70"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp us</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
