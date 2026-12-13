"use client";

import Link from "next/link";
import React, { Suspense, useCallback, useRef, useState } from "react";
import { DURATION, EASE_OUT, SPRING_SNAPPY, SPRING_SOFT, STAGGER } from "@/lib/motion";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MaskedLineReveal, StaggerGroup, StaggerItem } from "@/components/ui/kinetic-primitives";
import { ScrollArt } from "@/components/ScrollArt";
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
  Check,
  ExternalLink,
} from "lucide-react";
import { SITE_INFO } from "@/data/altraware";
import { getBriefDefaults } from "./brief-defaults";
import { normalizeContactPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";
import styles from "./contact.module.css";

const PROJECT_TYPES = [
  "Business Website",
  "Web / Mobile App",
  "Business System",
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
  const [direction, setDirection] = useState(1);
  const reduced = useReducedMotion();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [emailConfirmationSent, setEmailConfirmationSent] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [consent, setConsent] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusPending = useRef(false);
  const attachHeading = useCallback((node: HTMLHeadingElement | null) => {
    headingRef.current = node;
    if (node && focusPending.current) { headingRef.current?.focus({ preventScroll: true }); focusPending.current = false; }
  }, []);
  const goToStep = (next: number) => {
    if (next === step) return;
    focusPending.current = true;
    setDirection(next > step ? 1 : -1);
    setStep(next);
  };

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [projectType, setProjectType] = useState(() => PROJECT_TYPES[getBriefDefaults(initialPkg).typeIndex]);
  const [notes, setNotes] = useState(() => {
    if (initialEst) return initialEst;
    if (initialPkg) return `Selected package: ${initialPkg}`;
    return "";
  });
  const [budget, setBudget] = useState(() => BUDGET_RANGES[getBriefDefaults(initialPkg).budgetIndex]);
  const [timeline, setTimeline] = useState(TIMELINES[1]);
  const [website, setWebsite] = useState("");

  const canStep1 =
    name.trim().length > 1 &&
    Boolean(normalizeContactPhone(phone)) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const nameError = name.trim().length <= 1;
  const phoneError = !normalizeContactPhone(phone);
  const emailError = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const advance = () => {
    if (step === 1 && !canStep1) { setAttempted(true); return; }
    goToStep(Math.min(4, step + 1));
  };

  const whatsappSummaryUrl = `https://wa.me/255792867427?text=${encodeURIComponent(
    `Habari Altraware! Name: ${name || "—"} | Org: ${
      company || "—"
    } | Phone: ${phone || "—"} | Email: ${
      email || "—"
    } | Project: ${projectType} | Budget: ${budget} | Timeline: ${timeline} | Notes: ${
      notes || "None"
    }`
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 4) { advance(); return; }
    if (!canStep1) { goToStep(1); setAttempted(true); return; }
    if (!consent || submitting) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          company,
          projectType,
          budget,
          timeline,
          notes,
          consent,
          website,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; clientEmailSent?: boolean };
      if (!res.ok || !data.ok) {
        setSubmitError(data.error || "Could not send your brief. Please try again.");
        return;
      }
      setEmailConfirmationSent(Boolean(data.clientEmailSent));
      focusPending.current = true;
      setSubmitted(true);
    } catch {
      setSubmitError("Network error while sending your brief. You can still send via WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div role="status" className="rounded-3xl bg-[var(--bg-surface)] p-8 text-center shadow-[0_20px_50px_-24px_rgba(11,13,18,0.16)]">
        <motion.div initial={reduced ? false : { scale: .7 }} animate={{ scale: 1 }} transition={reduced ? { duration: 0 } : SPRING_SNAPPY} className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
          <CheckCircle2 className="h-7 w-7" />
        </motion.div>
        <StaggerGroup stagger={STAGGER.base}><StaggerItem>
        <h2 ref={attachHeading} tabIndex={-1} className="font-serif-display mt-5 text-3xl text-[var(--ink-primary)]">
          Brief received, {name}.
        </h2></StaggerItem><StaggerItem>
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-[var(--ink-secondary)]">
          {emailConfirmationSent
            ? `We've sent a confirmation email to ${email} and notified the Altraware team. You can also continue directly on WhatsApp below.`
            : "Your brief has been saved for the Altraware team. You can also continue directly on WhatsApp below."}
        </p></StaggerItem><StaggerItem>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[var(--ink-secondary)]">For detailed updates and documents, sign in to your client portal using the same verified email address you entered on your brief. You can choose to enable browser notifications there.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/portal" className={`${styles.primaryAction} inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent-fill-on-white)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--accent-fill-hover)]`}><ArrowRight className="h-4 w-4"/> Open client portal</Link>
          <a
            href={whatsappSummaryUrl}
            target="_blank"
            rel="noreferrer"
            className={`${styles.primaryAction} inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent-fill-on-white)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--accent-fill-hover)]`}
          >
            <MessageCircle className="h-4 w-4" />
            <span>Send directly on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => {
              focusPending.current = true;
              setDirection(-1);
              setSubmitted(false);
              setStep(1);
            }}
            className="min-h-[44px] rounded-full border border-[var(--border-hairline)] px-5 py-3 text-sm font-semibold"
          >
            Edit brief
          </button>
        </div></StaggerItem></StaggerGroup>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={`${styles.briefForm} rounded-3xl bg-[var(--bg-surface)] p-6 shadow-[0_20px_50px_-24px_rgba(11,13,18,0.12)] sm:p-9`}
    >
      <div className={styles.formIntro}><span>YOUR PROJECT BRIEF</span><span aria-live="polite">STEP {step} OF 4</span></div>
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <div className={styles.progress} aria-hidden="true"><motion.span initial={false} animate={{ scaleX: step / 4 }} transition={reduced ? { duration: 0 } : SPRING_SOFT}/></div>
      {/* Stepper */}
      <div className={`${styles.stepper} grid grid-cols-4 gap-2 border-b border-[var(--border-hairline)] pb-6`}>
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
                if (item.n < step || canStep1) goToStep(item.n);
              }}
              aria-current={active ? "step" : undefined}
              aria-label={`${item.title}, step ${item.n} of 4${active ? ", current step" : done ? ", completed" : ""}`}
              disabled={item.n > step && !canStep1}
              className={`${styles.stepButton} min-h-[44px] text-left`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "font-mono-tech flex h-6 w-6 items-center justify-center rounded-full text-sm font-bold",
                    active
                      ? "bg-[var(--accent-fill-on-white)] text-white"
                      : done
                      ? "bg-emerald-600 text-white"
                      : "bg-[var(--bg-muted)] text-[var(--ink-secondary)]"
                  )}
                >
                  {done ? <motion.span initial={reduced ? false : { scale: .6 }} animate={{ scale: 1 }} transition={reduced ? { duration: 0 } : SPRING_SNAPPY}><Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" /></motion.span> : item.n}
                </span>
                <span className="hidden text-sm font-semibold text-[var(--ink-primary)] sm:inline">
                  {item.title}
                </span>
              </div>
              <p className="mt-1 hidden text-[13px] text-[var(--ink-secondary)] sm:block">
                {item.sub}
              </p>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" custom={direction} initial={false}>
      <motion.div key={step} custom={direction} variants={{ enter: (dir: number) => ({ x: reduced ? 0 : 24 * dir, opacity: reduced ? 1 : 0 }), center: { x: 0, opacity: 1 }, exit: (dir: number) => ({ x: reduced ? 0 : -20 * dir, opacity: reduced ? 1 : 0 }) }} initial="enter" animate="center" exit="exit" transition={reduced ? { duration: 0 } : { duration: DURATION.ui, ease: EASE_OUT }}>
      {/* Step 1 */}
      {step === 1 && (
        <div className="mt-6 space-y-5">
          <div>
            <h2 ref={attachHeading} tabIndex={-1} className="font-serif-display text-3xl text-[var(--ink-primary)]">
              About you
            </h2>
            <p className="mt-1 text-base text-[var(--ink-secondary)]">
              Enter your contact information so we can get back to you. Fields marked * are required.
            </p>
          </div>

          {attempted && !canStep1 && <motion.div initial={reduced ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={reduced ? { duration: 0 } : { duration: DURATION.fast, ease: EASE_OUT }} className={styles.errorSummary} role="alert">Please check the following: <ul>{nameError && <li><a href="#contact-name">Enter your name (at least 2 characters).</a></li>}{phoneError && <li><a href="#contact-phone">Enter a valid phone number, e.g. 0712 345 678 or +255 712 345 678.</a></li>}{emailError && <li><a href="#contact-email">Enter a valid email address.</a></li>}</ul></motion.div>}
          <div>
            <label
              htmlFor="contact-name"
              className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
            >
              Your Name · Jina lako *
            </label>
            <input
              id="contact-name"
              type="text" autoComplete="name" aria-invalid={attempted && nameError} aria-describedby={attempted && nameError ? "name-error" : undefined}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Amina Hassan"
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-base outline-none focus:border-[var(--accent-terracotta)]"
            />
              {attempted && nameError && <p id="name-error" className={styles.error}>Enter at least 2 characters.</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-phone"
                className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
              >
                Phone (WhatsApp) · Namba ya Simu *
              </label>
              <input
                id="contact-phone"
                type="tel" inputMode="tel" autoComplete="tel" aria-invalid={attempted && phoneError} aria-describedby={attempted && phoneError ? "phone-hint phone-error" : "phone-hint"}
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+255 7XX XXX XXX"
                className="min-h-[44px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-base outline-none focus:border-[var(--accent-terracotta)]"
              />
              <p id="phone-hint" className="mt-1 text-xs text-[var(--ink-secondary)]">Tanzania: 07xx or 06xx. Other countries: use + and country code.</p>
              {attempted && phoneError && <p id="phone-error" className={styles.error}>Enter a valid phone number, e.g. 0712 345 678 or +255 712 345 678.</p>}
            </div>
            <div>
              <label
                htmlFor="contact-email"
                className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
              >
                Email · Barua pepe *
              </label>
              <input
                id="contact-email"
                type="email" autoComplete="email" aria-invalid={attempted && emailError} aria-describedby={attempted && emailError ? "email-error" : undefined}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.co.tz"
                className="min-h-[44px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-base outline-none focus:border-[var(--accent-terracotta)]"
              />
              {attempted && emailError && <p id="email-error" className={styles.error}>Enter a valid email address.</p>}
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-company"
              className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
            >
              Company / Org · Kampuni au Taasisi
            </label>
            <input
              id="contact-company"
              type="text" autoComplete="organization"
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
            <h2 ref={attachHeading} tabIndex={-1} className="font-serif-display text-3xl text-[var(--ink-primary)]">
              The project
            </h2>
            <p className="mt-1 text-base text-[var(--ink-secondary)]">
              What are we building together?
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {PROJECT_TYPES.map((type) => (
              <motion.button
                whileTap={reduced ? undefined : { scale: .97 }}
                key={type}
                type="button"
                onClick={() => setProjectType(type)} aria-pressed={projectType === type}
                className={cn(
                  "min-h-[44px] rounded-full border px-4 py-2 text-sm font-semibold",
                  projectType === type
                    ? "border-[#e84a27] bg-[var(--accent-fill-on-white)] text-white"
                    : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
                )}
              >
                {type}
              </motion.button>
            ))}
          </div>

          <div>
            <label
              htmlFor="contact-notes"
              className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
            >
              Project notes · Maelezo ya mradi
            </label>
            <p className={styles.briefPrompt}><span>THINKING PROMPT</span> <span className={styles.typedPrompt}>What would make your day easier?</span></p>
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
            <h2 ref={attachHeading} tabIndex={-1} className="font-serif-display text-3xl text-[var(--ink-primary)]">
              Budget &amp; time
            </h2>
            <p className="mt-1 text-base text-[var(--ink-secondary)]">
              Pick the range and timeline closest to your plan.
            </p>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-[var(--ink-primary)]">
              Investment range
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {BUDGET_RANGES.map((b) => (
                <motion.button
                  whileTap={reduced ? undefined : { scale: .97 }}
                  key={b}
                  type="button"
                  onClick={() => setBudget(b)} aria-pressed={budget === b}
                  className={cn(
                    "min-h-[44px] rounded-xl border p-3.5 text-left text-sm font-semibold tabular-nums",
                    budget === b
                      ? "border-[#e84a27] bg-[#e84a27]/10 text-[var(--ink-primary)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]"
                  )}
                >
                  {b}
                </motion.button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-[var(--ink-primary)]">
              Target timeline
            </p>
            <div className="flex flex-wrap gap-2">
              {TIMELINES.map((t) => (
                <motion.button
                  whileTap={reduced ? undefined : { scale: .97 }}
                  key={t}
                  type="button"
                  onClick={() => setTimeline(t)} aria-pressed={timeline === t}
                  className={cn(
                    "min-h-[44px] rounded-full border px-4 py-2 text-sm font-semibold",
                    timeline === t
                      ? "border-[#000000] bg-[#000000] text-white dark:border-[#e84a27] dark:bg-[var(--accent-fill-on-white)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]"
                  )}
                >
                  {t}
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 4 */}
      {step === 4 && (
        <div className="mt-6 space-y-4">
          <h2 ref={attachHeading} tabIndex={-1} className="font-serif-display text-3xl text-[var(--ink-primary)]">
            Review &amp; send
          </h2>
          <div className="space-y-2 border-y border-[var(--border-hairline)] py-5 text-base">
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
              <p className="pt-2 text-sm text-[var(--ink-secondary)]">
                Notes: {notes}
              </p>
            )}
          </div>
          <label className="flex items-start gap-3 text-sm leading-relaxed text-[var(--ink-primary)]">
            <input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} required className="mt-1 h-5 w-5 shrink-0 accent-[#e84a27]" />
            <span>I understand that the brief is prepared for WhatsApp and I can review it before sending. I have read the <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="underline">privacy notice</Link> and <Link href="/terms" target="_blank" rel="noopener noreferrer" className="underline">terms</Link>.</span>
          </label>
        </div>
      )}

      </motion.div></AnimatePresence>
      {/* Step Controls */}
      <div className="mt-8 flex items-center justify-between border-t border-[var(--border-hairline)] pt-5">
        <button
          type="button"
          onClick={() => goToStep(Math.max(1, step - 1))}
          disabled={step === 1}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-5 py-2 text-sm font-semibold disabled:opacity-40"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </button>

        {step < 4 ? (
          <button
            type="button"
            onClick={advance}
            className={`${styles.primaryAction} inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--accent-fill-on-white)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-fill-hover)] disabled:opacity-40`}
          >
            Continue <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <div className="flex flex-col items-end gap-2">
            {submitError && <p role="alert" className="text-xs font-medium text-red-600">{submitError}</p>}
            <button
              type="submit" disabled={!consent || submitting}
              className={`${styles.primaryAction} inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--accent-fill-on-white)] disabled:cursor-not-allowed disabled:opacity-50 px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-fill-hover)]`}
            >
              {submitting ? "Sending brief..." : "Submit brief"} <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </form>
  );
}

export default function ContactPage() {
  return (
    <>
      <section className="relative overflow-x-clip border-b border-[var(--border-hairline)]">
        
        
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            Start a project
          </p>
          <h1 className="font-serif-display mt-4 max-w-4xl text-5xl leading-[1.02] tracking-tight text-[var(--ink-primary)] sm:text-6xl lg:text-7xl">
            <MaskedLineReveal onMount lines={["Tell us your vision.", <span key="line" className="italic text-[var(--accent-terracotta)]">We’ll cost it honestly.</span>]} />
          </h1>
          <StaggerGroup delay={0.1}><StaggerItem distance={12}><p className="mt-5 max-w-2xl text-lg text-[var(--ink-secondary)]">
            Prepare your brief in four simple steps, then send it on WhatsApp.
            We aim to reply within one business day, in English or Kiswahili.
          </p>
          <div className={styles.heroNote}><span aria-hidden="true" className={styles.cursor}>→</span><span>From an idea to a clear plan.</span></div></StaggerItem></StaggerGroup>
          <ScrollArt className={styles.heroArt}><svg viewBox="0 0 220 220" fill="none" aria-hidden="true"><rect x="35" y="35" width="150" height="150" rx="24"/><path d="M65 80h90M65 110h65M65 140h40"/><circle cx="165" cy="155" r="25"/><path d="M155 155h20m-10-10v20"/></svg></ScrollArt>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Left Direct Contact Info */}
            <div className="space-y-8 lg:col-span-5">
              <div className="border-t border-[var(--border-hairline)] pt-6">
                <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
                  Get in touch
                </p>

                <div className="mt-6 space-y-5">
                  <div className="flex items-start gap-3.5">
                    <MapPin className="mt-0.5 h-5 w-5 text-[var(--accent-terracotta)]" />
                    <div>
                      <p className="font-mono-tech text-[13px] uppercase tracking-wider text-[var(--ink-secondary)]">
                        ADDRESS
                      </p>
                      <p className="text-base font-semibold text-[var(--ink-primary)]">
                        {SITE_INFO.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Phone className="mt-0.5 h-5 w-5 text-[var(--accent-terracotta)]" />
                    <div>
                      <p className="font-mono-tech text-[13px] uppercase tracking-wider text-[var(--ink-secondary)]">
                        PHONE
                      </p>
                      <a
                        href="tel:+255792867427"
                        className="tabular-nums text-base font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-terracotta)]"
                      >
                        {SITE_INFO.phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Mail className="mt-0.5 h-5 w-5 text-[var(--accent-terracotta)]" />
                    <div>
                      <p className="font-mono-tech text-[13px] uppercase tracking-wider text-[var(--ink-secondary)]">
                        EMAIL
                      </p>
                      <a
                        href={`mailto:${SITE_INFO.email}`}
                        className="break-all text-base font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-terracotta)]"
                      >
                        {SITE_INFO.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Clock className="mt-0.5 h-5 w-5 text-[var(--accent-terracotta)]" />
                    <div>
                      <p className="font-mono-tech text-[13px] uppercase tracking-wider text-[var(--ink-secondary)]">
                        WORKING HOURS
                      </p>
                      <p className="text-base font-semibold text-[var(--ink-primary)]">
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
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Chat on WhatsApp now</span>
                  </a>
                  <a
                    href={SITE_INFO.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-4 py-2.5 text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className={styles.nextSteps}>
                <div className={styles.nextHead}><div><p>FROM BRIEF TO CONVERSATION</p><h2>What happens next?</h2></div><ScrollArt tilt={8}><svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><rect x="18" y="25" width="64" height="50" rx="9"/><path d="m20 32 30 24 30-24M34 69h32"/><circle cx="78" cy="24" r="9" fill="currentColor"/></svg></ScrollArt></div>
                <StaggerGroup as="ul" stagger={STAGGER.base} className={styles.nextList}><StaggerItem as="li"><span>01</span><div><strong>Prepare your brief</strong><p>Tell us what you need, your budget and your preferred timeline.</p></div></StaggerItem><StaggerItem as="li"><span>02</span><div><strong>Send it on WhatsApp</strong><p>Review the prepared message and tap send in WhatsApp.</p></div></StaggerItem><StaggerItem as="li"><span>03</span><div><strong>Let’s talk it through</strong><p>Our team will discuss your idea and the right next step with you.</p></div></StaggerItem></StaggerGroup>
              </div>

              <div className="border-t border-[var(--border-hairline)] pt-6">
                <div className="flex items-center gap-2 text-base font-semibold text-[var(--ink-primary)]">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  <span>Privacy &amp; Data Promise</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Your brief stays on this page until you choose to open WhatsApp.
                  Review the message before sending and avoid including passwords
                  or other sensitive information.
                </p>
              </div>
            </div>

            {/* Right 4-Step Form */}
            <div className="lg:col-span-7">
              <Suspense
                fallback={
                  <div className="rounded-3xl bg-[var(--bg-surface)] p-8 text-base">
                    The interactive brief requires JavaScript. You can contact us using WhatsApp or email above.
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
