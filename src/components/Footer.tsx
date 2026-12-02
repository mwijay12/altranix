import React from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, Phone, Mail, ShieldCheck } from "lucide-react";
import { SITE_INFO } from "@/data/altraware";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[#0A1735] text-[#F5F2EB]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 p-1.5">
                <img
                  src={SITE_INFO.logoUrl}
                  alt="Altraware Technology"
                  className="h-full w-full object-contain"
                />
              </span>
              <div>
                <p className="text-base font-semibold tracking-tight">
                  Altraware Technology
                </p>
                <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-white/60">
                  Dar es Salaam · {SITE_INFO.coordinates}
                </p>
              </div>
            </div>

            <p className="font-serif-display mt-6 max-w-md text-2xl leading-snug text-white">
              Mizizi ya nyumbani.{" "}
              <span className="italic text-[#E0724A]">Ufundi wa dunia.</span>
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/70">
              Tanzanian software studio building fast websites, offline-first
              mobile apps, and purpose-built business systems — in Kiswahili and
              English, with M-Pesa at the core.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3.5 py-1.5 text-xs text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>PDPA 2022 compliant · 100% source code ownership</span>
            </div>
          </div>

          {/* Studio Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-white/50">
                Studio
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-white/80">
                <li>
                  <Link href="/" className="hover:text-white">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-white">
                    Our Story · Mizizi
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="hover:text-white">
                    What We Build
                  </Link>
                </li>
                <li>
                  <Link href="/process" className="hover:text-white">
                    Our Process · Njia
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-white">
                    Pricing & Estimator
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white">
                    Start a Project
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-white/50">
                Platforms & Work
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-white/80">
                <li>
                  <Link href="/platforms" className="hover:text-white">
                    Interactive Demos
                  </Link>
                </li>
                <li>
                  <a
                    href={SITE_INFO.faidaLiveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-white"
                  >
                    Faida POS <ArrowUpRight className="h-3 w-3" />
                  </a>
                </li>
                <li>
                  <a
                    href={SITE_INFO.caretrackLiveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-white"
                  >
                    CareTrack <ArrowUpRight className="h-3 w-3" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://shule-direct-pro.vercel.app/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-white"
                  >
                    ShuleAltra Pro <ArrowUpRight className="h-3 w-3" />
                  </a>
                </li>
                <li>
                  <Link href="/impact" className="hover:text-white">
                    All 11 Live Projects →
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-white/50">
                Dar es Salaam
              </p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E0724A]" />
                  <span>{SITE_INFO.location}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-[#E0724A]" />
                  <a href="tel:+255792867427" className="hover:text-white">
                    {SITE_INFO.phone}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-[#E0724A]" />
                  <a
                    href={`mailto:${SITE_INFO.email}`}
                    className="break-all hover:text-white"
                  >
                    {SITE_INFO.email}
                  </a>
                </li>
              </ul>
              <a
                href={SITE_INFO.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#C85A32] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#b04d28]"
              >
                WhatsApp Studio <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/55 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Altraware Technology · Founded by David
            Mwijage & Clemence Ng&apos;unda · Dar es Salaam, Tanzania.
          </p>
          <p className="font-mono-tech">
            Hatutashiriki taarifa zako · {SITE_INFO.hours}
          </p>
        </div>
      </div>
    </footer>
  );
}
