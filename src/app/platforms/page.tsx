"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Download,
  GitBranch,
  Plus,
  Minus,
  Trash2,
  Wifi,
  WifiOff,
  CheckCircle2,
  Smartphone,
  Bell,
} from "lucide-react";
import {
  POS_DEMO_ITEMS,
  CARETRACK_DEMO_RECORDS,
  SITE_INFO,
} from "@/data/altraware";
import { CtaBand } from "@/components/CtaBand";
import {
  FilmGrain,
  BlueprintGrid,
  OfflineSyncTopologySvg,
  TelemetryPulseSvg,
} from "@/components/TechTextures";
import { cn } from "@/lib/utils";

type PaymentMethod = "M-PESA" | "TIGO" | "CASH";

interface CartLine {
  id: string;
  qty: number;
}

export default function PlatformsPage() {
  const [activeTab, setActiveTab] = useState<"faida" | "caretrack">("faida");

  // Faida POS interactive state
  const [posLang, setPosLang] = useState<"SW" | "EN">("SW");
  const [offlineSim, setOfflineSim] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("M-PESA");
  const [receiptStatus, setReceiptStatus] = useState<string | null>(null);

  // CareTrack interactive state
  const [records, setRecords] = useState(
    CARETRACK_DEMO_RECORDS.map((r) => ({ ...r }))
  );
  const [roomFilter, setRoomFilter] = useState<string>("All");
  const [smsLog, setSmsLog] = useState<string>(
    "Ready — tap any child card to log arrival or send guardian SMS."
  );

  const addItem = (id: string) => {
    setReceiptStatus(null);
    setCart((prev) => {
      const existing = prev.find((l) => l.id === id);
      if (existing) {
        return prev.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l));
      }
      return [...prev, { id, qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((l) => (l.id === id ? { ...l, qty: l.qty + delta } : l))
        .filter((l) => l.qty > 0)
    );
  };

  const subtotal = cart.reduce((acc, line) => {
    const item = POS_DEMO_ITEMS.find((i) => i.id === line.id);
    return acc + (item ? item.priceTzs * line.qty : 0);
  }, 0);
  const vat = Math.round(subtotal * 0.18);
  const total = subtotal + vat;

  const handleCheckout = () => {
    if (total === 0) return;
    setReceiptStatus(
      offlineSim
        ? `Saved locally in SQLite (${paymentMethod}) · TSh ${total.toLocaleString("en-US")} — will auto-sync when 2G/4G returns.`
        : `${paymentMethod} STK simulation complete · Receipt #FD-8241 · TSh ${total.toLocaleString("en-US")} confirmed.`
    );
    setCart([]);
  };

  const toggleChildStatus = (id: string) => {
    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== id) return rec;
        const nextStatus =
          rec.status === "Present"
            ? ("Checked Out" as const)
            : ("Present" as const);
        const nowMsg =
          nextStatus === "Present"
            ? `SMS sent to ${rec.guardian} (${rec.guardianPhone}): "${rec.childName} checked in safely at ${rec.room}."`
            : `SMS sent to ${rec.guardian} (${rec.guardianPhone}): "${rec.childName} signed out."`;
        setSmsLog(nowMsg);
        return {
          ...rec,
          status: nextStatus,
          lastSms:
            nextStatus === "Present"
              ? "Just now · Arrival SMS sent"
              : "Just now · Pickup SMS sent",
        };
      })
    );
  };

  const filteredRecords =
    roomFilter === "All"
      ? records
      : records.filter((r) => r.room === roomFilter);

  return (
    <>
      {/* Header */}
      <section className="relative overflow-hidden border-b border-[var(--border-hairline)]">
        <FilmGrain opacity={0.04} />
        <BlueprintGrid />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            Interactive Platforms
          </p>
          <h1 className="font-serif-display mt-3 max-w-4xl text-5xl leading-[1.04] tracking-tight text-[var(--ink-primary)] sm:text-6xl">
            Don&apos;t take our word.{" "}
            <span className="italic text-[var(--accent-terracotta)]">
              Touch the software.
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-[var(--ink-secondary)]">
            Two live, clickable demos — a retail checkout and a care-centre
            dashboard. Built the Altraware way: Kiswahili-first, offline-ready,
            M-Pesa native.
          </p>

          {/* Switcher + External Links */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
              <button
                type="button"
                onClick={() => setActiveTab("faida")}
                className={cn(
                  "rounded-full px-5 py-2 text-sm font-semibold transition",
                  activeTab === "faida"
                    ? "bg-[#000000] text-white dark:bg-[#e84a27]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                )}
              >
                Faida POS
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("caretrack")}
                className={cn(
                  "rounded-full px-5 py-2 text-sm font-semibold transition",
                  activeTab === "caretrack"
                    ? "bg-[#000000] text-white dark:bg-[#e84a27]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                )}
              >
                CareTrack
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={SITE_INFO.faidaLiveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent-terracotta)]"
              >
                <span>Faida Web App</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={SITE_INFO.faidaApkUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#e84a27] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c93b1c]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download Faida Flutter APK</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Demo Workspace */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-muted)]/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          {activeTab === "faida" ? (
            <div className="grid gap-8 lg:grid-cols-12">
              {/* POS Terminal */}
              <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-sm sm:p-7 lg:col-span-7">
                {/* POS Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#000000] font-serif-display text-xl text-white">
                      F
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[var(--ink-primary)]">
                        Faida POS
                      </p>
                      <p className="font-mono-tech text-[11px] text-[var(--ink-secondary)]">
                        Duka la Neema · Kariakoo ·{" "}
                        <span
                          className={
                            offlineSim ? "text-amber-500" : "text-emerald-500"
                          }
                        >
                          ● {offlineSim ? "Offline SQLite" : "Online"}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPosLang((l) => (l === "SW" ? "EN" : "SW"))
                      }
                      className="font-mono-tech rounded-full border border-[var(--border-hairline)] px-3 py-1 text-xs font-medium"
                    >
                      {posLang === "SW" ? "SW / EN" : "EN / SW"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setOfflineSim((v) => !v)}
                      className={cn(
                        "font-mono-tech inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition",
                        offlineSim
                          ? "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                          : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      )}
                    >
                      {offlineSim ? (
                        <WifiOff className="h-3 w-3" />
                      ) : (
                        <Wifi className="h-3 w-3" />
                      )}
                      <span>{offlineSim ? "Offline Mode" : "Offline-ready"}</span>
                    </button>
                  </div>
                </div>

                <p className="font-mono-tech mt-5 text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                  {posLang === "SW"
                    ? "GUSA BIDHAA KUWEKA — TAP ITEMS TO ADD"
                    : "TAP ITEMS TO ADD — GUSA BIDHAA KUWEKA"}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {POS_DEMO_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => addItem(item.id)}
                      className="group rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-left transition hover:border-[var(--accent-terracotta)] active:scale-[0.98]"
                    >
                      <span className="font-mono-tech text-[10px] text-[var(--ink-secondary)]">
                        Stock: {item.stock}
                      </span>
                      <p className="mt-1 text-sm font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-terracotta)]">
                        {posLang === "SW" ? item.nameSw : item.nameEn}
                      </p>
                      <p className="font-mono-tech mt-2 text-xs font-bold text-[var(--ink-primary)]">
                        TSh {item.priceTzs.toLocaleString("en-US")}
                      </p>
                    </button>
                  ))}
                </div>

                {/* Metrics Strip */}
                <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[var(--border-hairline)] pt-5 sm:grid-cols-4">
                  {[
                    { k: "0.8s", v: "avg. sale checkout" },
                    { k: "100%", v: "works offline" },
                    { k: "3×", v: "faster stock-take" },
                    { k: "SMS", v: "daily report to owner" },
                  ].map((m) => (
                    <div
                      key={m.v}
                      className="rounded-xl bg-[var(--bg-muted)]/60 p-3"
                    >
                      <p className="font-serif-display text-2xl text-[var(--ink-primary)]">
                        {m.k}
                      </p>
                      <p className="text-[11px] text-[var(--ink-secondary)]">
                        {m.v}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Receipt Drawer */}
              <div className="flex flex-col justify-between rounded-3xl border border-[var(--border-hairline)] bg-[#000000] p-6 text-white lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div>
                      <p className="text-sm font-semibold">Receipt</p>
                      <p className="font-mono-tech text-[11px] text-white/60">
                        #FD-8241 · 08:38 · Cashier: Neema
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCart([])}
                      className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs text-white/80 hover:bg-white/20"
                    >
                      <Trash2 className="h-3 w-3" /> clear
                    </button>
                  </div>

                  <div className="my-5 min-h-[160px] space-y-2.5">
                    {cart.length === 0 ? (
                      <div className="flex h-40 items-center justify-center rounded-2xl border border-dashed border-white/15 p-4 text-center text-xs text-white/55">
                        {posLang === "SW"
                          ? "Kikapu ni tupu — gusa bidhaa kuanza mauzo"
                          : "Cart is empty — tap items to start a sale"}
                      </div>
                    ) : (
                      cart.map((line) => {
                        const item = POS_DEMO_ITEMS.find(
                          (i) => i.id === line.id
                        );
                        if (!item) return null;
                        return (
                          <div
                            key={line.id}
                            className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2.5 text-sm"
                          >
                            <div>
                              <p className="font-medium">
                                {posLang === "SW" ? item.nameSw : item.nameEn}
                              </p>
                              <p className="font-mono-tech text-xs text-white/60">
                                TSh{" "}
                                {(item.priceTzs * line.qty).toLocaleString(
                                  "en-US"
                                )}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => updateQty(line.id, -1)}
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="font-mono-tech w-5 text-center text-xs">
                                {line.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQty(line.id, 1)}
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {receiptStatus && (
                    <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3 text-xs text-emerald-200">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{receiptStatus}</span>
                    </div>
                  )}
                </div>

                <div className="border-t border-white/10 pt-4">
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-white/70">
                      <span>Subtotal</span>
                      <span className="font-mono-tech">
                        TSh {subtotal.toLocaleString("en-US")}
                      </span>
                    </div>
                    <div className="flex justify-between text-white/70">
                      <span>VAT (18%)</span>
                      <span className="font-mono-tech">
                        TSh {vat.toLocaleString("en-US")}
                      </span>
                    </div>
                    <div className="flex justify-between pt-1 text-base font-bold">
                      <span>Total</span>
                      <span className="font-mono-tech text-[#f59e0b]">
                        TSh {total.toLocaleString("en-US")}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {(["M-PESA", "TIGO", "CASH"] as PaymentMethod[]).map(
                      (method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={cn(
                            "font-mono-tech rounded-lg border py-2 text-xs font-semibold transition",
                            paymentMethod === method
                              ? "border-[#f59e0b] bg-[#f59e0b] text-white"
                              : "border-white/15 bg-white/5 text-white/70 hover:text-white"
                          )}
                        >
                          {method}
                        </button>
                      )
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleCheckout}
                    disabled={total === 0}
                    className="mt-3 w-full rounded-full bg-emerald-500 py-3 text-xs font-bold uppercase tracking-wider text-[#000000] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    CHARGE TSh {total.toLocaleString("en-US")}
                  </button>
                  <p className="font-mono-tech mt-2 text-center text-[10px] text-white/50">
                    STK push simulation · No real charge
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* CareTrack Interactive Demo */
            <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
                <div>
                  <p className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[var(--accent-terracotta)]">
                    CareTrack · Tumaini Care Centre
                  </p>
                  <h2 className="font-serif-display mt-1 text-3xl text-[var(--ink-primary)]">
                    Attendance, Health &amp; Guardian SMS
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {["All", "Mlimani Room", "Kilima Room"].map((room) => (
                    <button
                      key={room}
                      type="button"
                      onClick={() => setRoomFilter(room)}
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                        roomFilter === room
                          ? "border-[#000000] bg-[#000000] text-white dark:border-[#e84a27] dark:bg-[#e84a27]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]"
                      )}
                    >
                      {room}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-800 dark:text-emerald-200">
                <Bell className="h-4 w-4 shrink-0 text-emerald-500" />
                <span className="font-mono-tech">{smsLog}</span>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {filteredRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono-tech text-[11px] text-[var(--ink-secondary)]">
                          {rec.id} · {rec.room} · {rec.age}
                        </span>
                        <h3 className="mt-1 text-lg font-semibold text-[var(--ink-primary)]">
                          {rec.childName}
                        </h3>
                        <p className="text-xs text-[var(--ink-secondary)]">
                          Guardian: {rec.guardian} ({rec.guardianPhone})
                        </p>
                      </div>
                      <span
                        className={cn(
                          "font-mono-tech rounded-full px-3 py-1 text-[11px] font-semibold",
                          rec.status === "Present"
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : rec.status === "Pending"
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                            : "bg-slate-500/15 text-[var(--ink-secondary)]"
                        )}
                      >
                        {rec.status}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[var(--border-hairline)] pt-3 text-xs">
                      <div>
                        <span className="text-[var(--ink-secondary)]">
                          Fees:
                        </span>{" "}
                        <span className="font-medium text-[var(--ink-primary)]">
                          {rec.feeStatus}
                        </span>
                      </div>
                      <div>
                        <span className="text-[var(--ink-secondary)]">
                          Log:
                        </span>{" "}
                        <span className="font-medium text-[var(--ink-primary)]">
                          {rec.mealNote}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-[11px] text-[var(--ink-secondary)]">
                        {rec.lastSms}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleChildStatus(rec.id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#000000] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#222222] dark:bg-[#e84a27]"
                      >
                        <Smartphone className="h-3.5 w-3.5" />
                        <span>
                          {rec.status === "Present"
                            ? "Sign Out + SMS"
                            : "Check In + SMS"}
                        </span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Platform Summaries */}
      <section className="border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Faida POS Card */}
            <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8">
              <p className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[var(--accent-terracotta)]">
                RETAIL · DUKA · RESTAURANT
              </p>
              <h2 className="font-serif-display mt-2 text-4xl text-[var(--ink-primary)]">
                Faida POS
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Sales, inventory tracking, staff accounts &amp; instant thermal
                receipts. Works 100% offline on any Android device.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-[var(--ink-primary)]">
                <li>• 100% offline-first sales &amp; digital receipts</li>
                <li>• Smart stock alarms &amp; low inventory alerts</li>
                <li>• Daily automated sales summaries &amp; exports</li>
                <li>• Stock-take in a third of the time</li>
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={SITE_INFO.faidaLiveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#000000] px-5 py-2.5 text-xs font-semibold text-white dark:bg-[#e84a27]"
                >
                  Open Live Web App <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={SITE_INFO.faidaApkUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-5 py-2.5 text-xs font-semibold"
                >
                  <Download className="h-3.5 w-3.5" /> Android APK (Flutter)
                </a>
                <a
                  href={SITE_INFO.faidaRepoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-5 py-2.5 text-xs font-semibold"
                >
                  <GitBranch className="h-3.5 w-3.5" /> Releases
                </a>
              </div>
            </div>

            {/* CareTrack Card */}
            <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8">
              <p className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[var(--accent-terracotta)]">
                CARE CENTRES · SCHOOLS · NGOs
              </p>
              <h2 className="font-serif-display mt-2 text-4xl text-[var(--ink-primary)]">
                CareTrack
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Attendance, health notes, fees &amp; guardian updates — with
                privacy by design. Built to sync reliably even on 2G networks.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-[var(--ink-primary)]">
                <li>• One-tap attendance with guardian SMS</li>
                <li>• Health &amp; meal logs per child</li>
                <li>• Fees by M-Pesa with auto receipts</li>
                <li>• Role-based access · audit log · encrypted</li>
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={SITE_INFO.caretrackLiveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#000000] px-5 py-2.5 text-xs font-semibold text-white dark:bg-[#e84a27]"
                >
                  Open Live Web App <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-5 py-2.5 text-xs font-semibold"
                >
                  Talk to us about CareTrack
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2G & Offline Architecture Topology */}
      <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-[#0B0D12] p-8 text-[#F7F5F0] sm:p-12">
            <FilmGrain opacity={0.055} />
            <div className="relative z-10">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#F59E0B]">
                    ARCHITECTURE · 2G &amp; OFFLINE RESILIENCE
                  </p>
                  <h2 className="font-serif-display mt-2 text-3xl sm:text-4xl">
                    Built for real Tanzanian connectivity.
                  </h2>
                </div>
                <TelemetryPulseSvg className="h-auto w-56" />
              </div>

              <OfflineSyncTopologySvg className="mt-8 h-auto w-full text-[#F7F5F0]" />

              <div className="mt-8 grid grid-cols-2 gap-6 border-t border-white/15 pt-6 sm:grid-cols-4">
                <div>
                  <p className="font-serif-display tabular-nums text-3xl">0.8s</p>
                  <p className="mt-1 text-xs text-white/70">Local SQLite POS write</p>
                </div>
                <div>
                  <p className="font-serif-display tabular-nums text-3xl">2G</p>
                  <p className="mt-1 text-xs text-white/70">Delta cloud sync on signal</p>
                </div>
                <div>
                  <p className="font-serif-display tabular-nums text-3xl">18%</p>
                  <p className="mt-1 text-xs text-white/70">Automated TRA VAT tally</p>
                </div>
                <div>
                  <p className="font-serif-display tabular-nums text-3xl">100%</p>
                  <p className="mt-1 text-xs text-white/70">PDPA 2022 encrypted</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Deploy at your premises"
        title="Want this running in your business or centre?"
        subtitle="Faida POS and CareTrack are deployed, tailored and supported — installed in weeks with full staff training."
      />
    </>
  );
}
