"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ShieldCheck,
  MessageCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { SITE_INFO } from "@/data/altraware";
import { FilmGrain, BlueprintGrid } from "@/components/TechTextures";
import { cn } from "@/lib/utils";

const PROJECT_TYPES = [
  "Business Website",
  "Web / Mobile App",
  "Faida POS (Retail OS)",
  "CareTrack / School System",
  "Custom Integration (M-Pesa / AI)",
];

const BUDGET_RANGES = [
  "TSh 350K – 550K (Starter / Growth)",
  "TSh 750K – 1.2M (Pro / Custom App)",
  "TSh 1.2M – 3M (Faida POS / System)",
  "TSh 3M+ (Enterprise / Institutional)",
];

const TIMELINES = [
  "ASAP (1–2 weeks)",
  "This month (3–4 weeks)",
  "Flexible (6–10 weeks)",
];

function ContactBriefForm() {
  const searchParams = useSearchParams();
  const initialPkg = searchParams.get("package") ?? "";
  const initialEst = searchParams.get("estimate") ?? "";

  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [projectType, setProjectType] = useState(() => {
    if (initialPkg.includes("faida")) return "Faida POS (Retail OS)";
    if (initialPkg.includes("caretrack")) return "CareTrack / School System";
    if (initialPkg.includes("app")) return "Web / Mobile App";
    return PROJECT_TYPES[0];
  });
  const [notes, setNotes] = useState(() => {
    if (initialEst) return initialEst;
    if (initialPkg) return `Selected package: ${initialPkg}`;
    return "";
  });
  const [budget, setBudget] = useState(() => {
    if (initialPkg.includes("faida")) return BUDGET_RANGES[2];
    if (initialPkg.includes("caretrack")) return BUDGET_RANGES[3];
    if (initialPkg.includes("app")) return BUDGET_RANGES[1];
    return BUDGET_RANGES[0];
  });
  const [timeline, setTimeline] = useState(TIMELINES[1]);

  const canStep1 =
    name.trim().length > 1 &&
    phone.trim().length > 5 &&
    email.trim().includes("@");

  const whatsappSummaryUrl = `https://wa.me/255792867427?text=${encodeURIComponent(
    `Habari Altraware! Name: ${name || "—"} | Org: ${
      company || "—"
    } | Phone: ${phone || "—"} | Email: ${
      email || "—"
    } | Project: ${projectType} | Budget: ${budget} | Timeline: ${timeline} | Notes: ${
      notes || "None"
    }`
  )}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="rounded-3xl bg-[var(--bg-surface)] p-8 text-center shadow-[0_20px_50px_-24px_rgba(11,13,18,0.16)]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="font-serif-display mt-5 text-3xl text-[var(--ink-primary)]">
          Asante, {name}! Brief received.
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--ink-secondary)]">
          We reply within one business day — in Kiswahili or English. For
          immediate discussion with David &amp; Clemence, open your pre-filled
          brief directly in WhatsApp below.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <a
            href={whatsappSummaryUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Send directly on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setStep(1);
            }}
            className="min-h-[44px] rounded-full border border-[var(--border-hairline)] px-5 py-3 text-xs font-semibold"
          >
            Edit brief
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-[var(--bg-surface)] p-6 shadow-[0_20px_50px_-24px_rgba(11,13,18,0.12)] sm:p-9"
    >
      {/* Stepper */}
      <div className="grid grid-cols-4 gap-2 border-b border-[var(--border-hairline)] pb-6">
        {[
          { n: 1, title: "About you", sub: "Contact info" },
          { n: 2, title: "The project", sub: "What you need" },
          { n: 3, title: "Budget & time", sub: "Investment" },
          { n: 4, title: "Review & send", sub: "Confirm" },
        ].map((item) => {
          const active = step === item.n;
          const done = step > item.n;
          return (
            <button
              key={item.n}
              type="button"
              onClick={() => {
                if (item.n < step || canStep1) setStep(item.n);
              }}
              className="min-h-[44px] text-left"
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "font-mono-tech flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold",
                    active
                      ? "bg-[#e84a27] text-white"
                      : done
                      ? "bg-emerald-600 text-white"
                      : "bg-[var(--bg-muted)] text-[var(--ink-secondary)]"
                  )}
                >
                  {item.n}
                </span>
                <span className="hidden text-xs font-semibold text-[var(--ink-primary)] sm:inline">
                  {item.title}
                </span>
              </div>
              <p className="mt-1 hidden text-[11px] text-[var(--ink-secondary)] sm:block">
                {item.sub}
              </p>
            </button>
          );
        })}
      </div>

      {/* Step 1 */}
      {step === 1 && (
        <div className="mt-6 space-y-5">
          <div>
            <h2 className="font-serif-display text-3xl text-[var(--ink-primary)]">
              About you
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Enter your contact information so we can get back to you.
            </p>
          </div>

          <div>
            <label
              htmlFor="contact-name"
              className="mb-1.5 block text-xs font-semibold text-[var(--ink-primary)]"
            >
              Your Name · Jina lako *
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Amina Hassan"
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-base outline-none focus:border-[var(--accent-terracotta)]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-phone"
                className="mb-1.5 block text-xs font-semibold text-[var(--ink-primary)]"
              >
                Phone (WhatsApp) · Namba ya Simu *
              </label>
              <input
                id="contact-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+255 7XX XXX XXX"
                className="min-h-[44px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-base outline-none focus:border-[var(--accent-terracotta)]"
              />
            </div>
            <div>
              <label
                htmlFor="contact-email"
                className="mb-1.5 block text-xs font-semibold text-[var(--ink-primary)]"
              >
                Email · Barua pepe *
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.co.tz"
                className="min-h-[44px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-base outline-none focus:border-[var(--accent-terracotta)]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-company"
              className="mb-1.5 block text-xs font-semibold text-[var(--ink-primary)]"
            >
              Company / Org · Kampuni au Taasisi
            </label>
            <input
              id="contact-company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Optional"
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-base outline-none focus:border-[var(--accent-terracotta)]"
            />
          </div>
        </div>
      )}

      {/* Step 2 */}
      {step === 2 && (
        <div className="mt-6 space-y-5">
          <div>
            <h2 className="font-serif-display text-3xl text-[var(--ink-primary)]">
              The project
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              What are we building together?
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {PROJECT_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setProjectType(type)}
                className={cn(
                  "min-h-[44px] rounded-full border px-4 py-2 text-xs font-semibold transition",
                  projectType === type
                    ? "border-[#e84a27] bg-[#e84a27] text-white"
                    : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
                )}
              >
                {type}
              </button>
            ))}
          </div>

          <div>
            <label
              htmlFor="contact-notes"
              className="mb-1.5 block text-xs font-semibold text-[var(--ink-primary)]"
            >
              Project notes · Maelezo ya mradi
            </label>
            <textarea
              id="contact-notes"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tell us about your business, goals, M-Pesa needs, or offline requirements…"
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-base outline-none focus:border-[var(--accent-terracotta)]"
            />
          </div>
        </div>
      )}

      {/* Step 3 */}
      {step === 3 && (
        <div className="mt-6 space-y-6">
          <div>
            <h2 className="font-serif-display text-3xl text-[var(--ink-primary)]">
              Budget &amp; time
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Pick the range and timeline closest to your plan.
            </p>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-[var(--ink-primary)]">
              Investment range
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {BUDGET_RANGES.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBudget(b)}
                  className={cn(
                    "min-h-[44px] rounded-xl border p-3.5 text-left text-xs font-semibold tabular-nums transition",
                    budget === b
                      ? "border-[#e84a27] bg-[#e84a27]/10 text-[var(--ink-primary)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]"
                  )}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-[var(--ink-primary)]">
              Target timeline
            </p>
            <div className="flex flex-wrap gap-2">
              {TIMELINES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTimeline(t)}
                  className={cn(
                    "min-h-[44px] rounded-full border px-4 py-2 text-xs font-semibold transition",
                    timeline === t
                      ? "border-[#000000] bg-[#000000] text-white dark:border-[#e84a27] dark:bg-[#e84a27]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 4 */}
      {step === 4 && (
        <div className="mt-6 space-y-4">
          <h2 className="font-serif-display text-3xl text-[var(--ink-primary)]">
            Review &amp; send
          </h2>
          <div className="space-y-2 border-y border-[var(--border-hairline)] py-5 text-sm">
            <p>
              <span className="text-[var(--ink-secondary)]">Name:</span>{" "}
              <strong>{name}</strong>
            </p>
            <p>
              <span className="text-[var(--ink-secondary)]">Phone:</span>{" "}
              <strong className="tabular-nums">{phone}</strong>
            </p>
            <p>
              <span className="text-[var(--ink-secondary)]">Email:</span>{" "}
              <strong>{email}</strong>
            </p>
            {company && (
              <p>
                <span className="text-[var(--ink-secondary)]">Company:</span>{" "}
                <strong>{company}</strong>
              </p>
            )}
            <p>
              <span className="text-[var(--ink-secondary)]">Project:</span>{" "}
              <strong>{projectType}</strong>
            </p>
            <p>
              <span className="text-[var(--ink-secondary)]">Budget:</span>{" "}
              <strong className="tabular-nums">{budget}</strong>
            </p>
            <p>
              <span className="text-[var(--ink-secondary)]">Timeline:</span>{" "}
              <strong>{timeline}</strong>
            </p>
            {notes && (
              <p className="pt-2 text-xs text-[var(--ink-secondary)]">
                Notes: {notes}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Step Controls */}
      <div className="mt-8 flex items-center justify-between border-t border-[var(--border-hairline)] pt-5">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          disabled={step === 1}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-5 py-2 text-xs font-semibold disabled:opacity-40"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </button>

        {step < 4 ? (
          <button
            type="button"
            disabled={step === 1 && !canStep1}
            onClick={() => setStep((s) => Math.min(4, s + 1))}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#000000] px-6 py-2.5 text-xs font-semibold text-white transition hover:opacity-80 disabled:opacity-40 dark:bg-[#e84a27]"
          >
            Continue <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#e84a27] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#c93b1c]"
          >
            Confirm &amp; submit brief <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </form>
  );
}

export default function ContactPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-[var(--border-hairline)]">
        <FilmGrain opacity={0.04} />
        <BlueprintGrid />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            Start a project
          </p>
          <h1 className="font-serif-display mt-4 max-w-4xl text-5xl leading-[1.02] tracking-tight text-[var(--ink-primary)] sm:text-6xl lg:text-7xl">
            Tell us your vision.{" "}
            <span className="italic text-[var(--accent-terracotta)]">
              We’ll cost it honestly.
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-[var(--ink-secondary)]">
            Send your brief in four simple steps. We reply within one business
            day — in English or Swahili.
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Left Direct Contact Info */}
            <div className="space-y-8 lg:col-span-5">
              <div className="border-t border-[var(--border-hairline)] pt-6">
                <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
                  Get in touch
                </p>

                <div className="mt-6 space-y-5">
                  <div className="flex items-start gap-3.5">
                    <MapPin className="mt-0.5 h-5 w-5 text-[var(--accent-terracotta)]" />
                    <div>
                      <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-secondary)]">
                        ADDRESS
                      </p>
                      <p className="text-sm font-semibold text-[var(--ink-primary)]">
                        {SITE_INFO.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Phone className="mt-0.5 h-5 w-5 text-[var(--accent-terracotta)]" />
                    <div>
                      <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-secondary)]">
                        PHONE
                      </p>
                      <a
                        href="tel:+255792867427"
                        className="tabular-nums text-sm font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-terracotta)]"
                      >
                        {SITE_INFO.phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Mail className="mt-0.5 h-5 w-5 text-[var(--accent-terracotta)]" />
                    <div>
                      <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-secondary)]">
                        EMAIL
                      </p>
                      <a
                        href={`mailto:${SITE_INFO.email}`}
                        className="break-all text-sm font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-terracotta)]"
                      >
                        {SITE_INFO.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Clock className="mt-0.5 h-5 w-5 text-[var(--accent-terracotta)]" />
                    <div>
                      <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-secondary)]">
                        WORKING HOURS
                      </p>
                      <p className="text-sm font-semibold text-[var(--ink-primary)]">
                        {SITE_INFO.hours}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href={SITE_INFO.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Chat on WhatsApp now</span>
                  </a>
                  <a
                    href={SITE_INFO.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)]"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="border-t border-[var(--border-hairline)] pt-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  <span>Privacy &amp; Data Promise</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  Your data is 100% yours. Encrypted storage, role-based access,
                  written data agreements (PDPA 2022 compliant). We never share
                  client data —{" "}
                  <span className="italic">hatutashiriki taarifa zako.</span>
                </p>
              </div>
            </div>

            {/* Right 4-Step Form */}
            <div className="lg:col-span-7">
              <Suspense
                fallback={
                  <div className="rounded-3xl bg-[var(--bg-surface)] p-8 text-sm">
                    Loading brief form…
                  </div>
                }
              >
                <ContactBriefForm />
              </Suspense>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
