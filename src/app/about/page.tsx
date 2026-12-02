import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, FileText, HeartHandshake, MapPin } from "lucide-react";
import { FOUNDERS, SITE_INFO } from "@/data/altraware";
import { CtaBand } from "@/components/CtaBand";
import { FilmGrain, BlueprintGrid } from "@/components/TechTextures";

export const metadata: Metadata = {
  title: "About — Our Roots",
  description:
    "Founded in Dar es Salaam by David Mwijage and Clemence Ng'unda. Local insight, privacy-minded engineering, and long-term support.",
};

const WHY_ITEMS = [
  {
    icon: MapPin,
    title: "Local insight",
    desc: "Mobile money, Kiswahili and the realities our clients work in.",
  },
  {
    icon: FileText,
    title: "Clear process",
    desc: "Fixed packages, defined timelines and written agreements.",
  },
  {
    icon: HeartHandshake,
    title: "Long-term support",
    desc: "Hosting, updates and maintenance after delivery.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy-minded engineering",
    desc: "We collect only the data a system genuinely needs (PDPA 2022 aligned).",
  },
];

const THREE_AREAS = [
  {
    num: "01",
    title: "Websites",
    desc: "Fast, mobile-first sites in Kiswahili and English that help businesses be found and contacted — from simple landing pages to full business sites with booking or ordering.",
  },
  {
    num: "02",
    title: "Apps",
    desc: "Web and mobile applications built to fit how our clients actually work.",
  },
  {
    num: "03",
    title: "Business systems",
    desc: "Purpose-built platforms such as Faida POS for retail and CareTrack for care centres, designed to work well where connectivity and resources are limited.",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Header */}
      <section className="relative overflow-hidden border-b border-[var(--border-hairline)]">
        <FilmGrain opacity={0.04} />
        <BlueprintGrid />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            Our Story · Mizizi
          </p>
          <h1 className="font-serif-display mt-3 max-w-4xl text-5xl leading-[1.04] tracking-tight text-[var(--ink-primary)] sm:text-6xl">
            From Dar es Salaam,{" "}
            <span className="italic text-[var(--accent-terracotta)]">
              to the world.
            </span>
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-[var(--ink-secondary)]">
            We help organisations move from paper, spreadsheets and scattered
            tools to reliable digital systems. Founded by David Mwijage and
            Clemence Ng&apos;unda, we build with data privacy in mind, work in
            clear phases with written agreements, and stay with our clients
            after launch through maintenance and support plans.
          </p>
        </div>
      </section>

      {/* Three Areas */}
      <section className="border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            What we do
          </p>
          <h2 className="font-serif-display mt-2 text-4xl text-[var(--ink-primary)]">
            Three areas. <span className="italic">One standard.</span>
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {THREE_AREAS.map((area) => (
              <div
                key={area.num}
                className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7"
              >
                <span className="font-mono-tech text-xs font-semibold text-[var(--accent-terracotta)]">
                  {area.num}
                </span>
                <h3 className="font-serif-display mt-3 text-3xl text-[var(--ink-primary)]">
                  {area.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {area.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The People */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-muted)]/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            The people
          </p>
          <h2 className="font-serif-display mt-2 text-4xl text-[var(--ink-primary)]">
            Founded by <span className="italic">two builders.</span>
          </h2>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {FOUNDERS.map((founder) => (
              <div
                key={founder.name}
                className="overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6"
              >
                <div className="aspect-[16/11] overflow-hidden rounded-2xl bg-[var(--bg-muted)]">
                  <img
                    src={founder.image}
                    alt={founder.name}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="mt-5">
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--accent-terracotta)]">
                    {founder.role}
                  </p>
                  <h3 className="font-serif-display mt-1 text-3xl text-[var(--ink-primary)]">
                    {founder.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {founder.bio}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {founder.focus.map((f) => (
                      <span
                        key={f}
                        className="font-mono-tech rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1 text-[11px] text-[var(--ink-secondary)]"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Altraware */}
      <section className="border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
                Why Altraware
              </p>
              <h2 className="font-serif-display mt-2 text-4xl text-[var(--ink-primary)]">
                Local insight. <span className="italic">Global craft.</span>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--ink-secondary)]">
                Small and medium businesses, schools, clinics, care centres,
                NGOs and contractors in Tanzania — with growing work for clients
                elsewhere in East Africa and internationally.
              </p>
              <div className="mt-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                <p className="font-serif-display text-4xl text-[var(--ink-primary)]">
                  15+
                </p>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                  projects delivered across TZ &amp; beyond
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {WHY_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
                  >
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-muted)] text-[var(--accent-terracotta)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-[var(--ink-primary)]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Studio in Motion Gallery */}
          <div className="mt-16">
            <p className="font-mono-tech mb-4 text-xs uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
              The studio in motion
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { src: SITE_INFO.streetImage, label: "Dar es Salaam commerce" },
                { src: SITE_INFO.communityImage, label: "Community & business owners" },
                { src: SITE_INFO.analyticsImage, label: "Analytics that owners read" },
                {
                  src: "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497492/faidahq.png",
                  label: "Faida POS Terminal & Dashboard",
                },
              ].map((photo) => (
                <div
                  key={photo.label}
                  className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2"
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-xl">
                    <img
                      src={photo.src}
                      alt={photo.label}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="px-2 py-2 text-xs font-medium text-[var(--ink-secondary)]">
                    {photo.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Next chapter"
        title="Let’s write your story next."
        subtitle="Tell us what you are building — whether a clean business website, an operational mobile app, or a full retail or school system."
      />
    </>
  );
}
