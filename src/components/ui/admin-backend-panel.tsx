"use client";
import { adminFetch } from "@/lib/admin-fetch";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Cloud, Cpu, Flame, ImageIcon, Mail, RefreshCw, Send, ShieldAlert, Tag, Trash2 } from "lucide-react";
import s from "./admin.module.css";
import { AdminClientUpdates } from "./admin-client-updates";
import { briefProjectId, type ConvertibleBrief } from "./brief-to-project";

type ProviderInfo = {
  id: "inception" | "agnes" | "groq";
  label: string;
  model: string;
  baseUrl: string;
  keyCount: number;
  keysMasked: string[];
};

type KeyResult = {
  provider: string;
  label: string;
  model: string;
  keyMask: string;
  status: "valid" | "rate_limited" | "invalid" | "error";
  httpStatus?: number;
  latencyMs: number;
  detail?: string;
};

type StatusPayload = {
  ok: boolean;
  firebase?: { ok: boolean; projectId: string };
  cloudinary: { ok: boolean; cloudName: string; message: string };
  smtp: { ok: boolean; host: string; user: string; message: string };
  aiProviders: ProviderInfo[];
  briefCount: number;
  mediaOverrideCount: number;
};

type BriefItem = ConvertibleBrief & {
  id: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  projectType: string;
  budget: string;
  timeline: string;
  notes?: string;
  clientEmailSent: boolean;
  adminEmailSent: boolean;
  createdAt: string;
};

type PricingOfferDraft = {
  active: boolean;
  badge: string;
  title: string;
  packageId: string;
  originalPriceTzs: number;
  offerPriceTzs: number;
  validUntil: string;
  note: string;
};

const DEFAULT_OFFER_DRAFT: PricingOfferDraft = {
  active: false,
  badge: "HOLIDAY OFFER",
  title: "December Holiday Special",
  packageId: "landing-page",
  originalPriceTzs: 300000,
  offerPriceTzs: 240000,
  validUntil: "2026-12-31",
  note: "Book before Dec 31 to lock in the holiday rate.",
};

export function AdminBackendPanel({onConvertBrief, convertedBriefs=[], canConvert=false}:{onConvertBrief?: (brief:ConvertibleBrief)=>void; convertedBriefs?:string[]; canConvert?:boolean}) {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [status, setStatus] = useState<StatusPayload | null>(null);
  const [briefs, setBriefs] = useState<BriefItem[]>([]);
  const [aiResults, setAiResults] = useState<KeyResult[] | null>(null);
  const [aiSummary, setAiSummary] = useState<{ total: number; valid: number; rateLimited: number; invalid: number; errors: number } | null>(null);
  const [testingEmail, setTestingEmail] = useState(false);
  const [testingAi, setTestingAi] = useState(false);
  const [deletingBriefId, setDeletingBriefId] = useState<string | null>(null);
  const [wipingBriefs, setWipingBriefs] = useState(false);
  const [chatProvider, setChatProvider] = useState<"" | "inception" | "agnes" | "groq">("");
  const [chatInput, setChatInput] = useState("");
  const [chatBusy, setChatBusy] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ role: "user" | "assistant"; content: string; meta?: string }>>([
    { role: "assistant", content: "Habari! I'm connected to your Inception, Agnes, and Groq pools. Ask me to draft a client email, quote, or system plan." },
  ]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [offerDraft, setOfferDraft] = useState<PricingOfferDraft>(DEFAULT_OFFER_DRAFT);
  const [savingOffer, setSavingOffer] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      const authRes = await adminFetch("/api/admin/auth", { cache: "no-store" });
      const authData = (await authRes.json()) as { authenticated?: boolean };
      const isAuth = Boolean(authData.authenticated);
      setAuthenticated(isAuth);
      if (!isAuth) return;

      const [statusRes, briefsRes, offerRes] = await Promise.all([
        adminFetch("/api/admin/status", { cache: "no-store" }),
        adminFetch("/api/admin/briefs", { cache: "no-store" }),
        adminFetch("/api/admin/pricing-offer", { cache: "no-store" }),
      ]);
      if (statusRes.ok) {
        setStatus((await statusRes.json()) as StatusPayload);
      }
      if (briefsRes.ok) {
        const bData = (await briefsRes.json()) as { briefs?: BriefItem[] };
        setBriefs(bData.briefs || []);
      }
      if (offerRes.ok) {
        const oData = (await offerRes.json()) as { offer?: PricingOfferDraft };
        if (oData.offer) setOfferDraft({ ...DEFAULT_OFFER_DRAFT, ...oData.offer });
      }
    } catch {
      setError("Failed to load backend diagnostics.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const authRes = await adminFetch("/api/admin/auth", { cache: "no-store" });
        const authData = (await authRes.json()) as { authenticated?: boolean };
        const isAuth = Boolean(authData.authenticated);
        if (!active) return;
        setAuthenticated(isAuth);
        if (!isAuth) return;

        const [statusRes, briefsRes, offerRes] = await Promise.all([
          adminFetch("/api/admin/status", { cache: "no-store" }),
          adminFetch("/api/admin/briefs", { cache: "no-store" }),
          adminFetch("/api/admin/pricing-offer", { cache: "no-store" }),
        ]);
        if (!active) return;
        if (statusRes.ok) {
          setStatus((await statusRes.json()) as StatusPayload);
        }
        if (briefsRes.ok) {
          const bData = (await briefsRes.json()) as { briefs?: BriefItem[] };
          setBriefs(bData.briefs || []);
        }
        if (offerRes.ok) {
          const oData = (await offerRes.json()) as { offer?: PricingOfferDraft };
          if (oData.offer) setOfferDraft({ ...DEFAULT_OFFER_DRAFT, ...oData.offer });
        }
      } catch {
        if (active) setError("Failed to load backend diagnostics.");
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function runTestEmail() {
    setTestingEmail(true);
    setMessage("");
    setError("");
    try {
      const res = await adminFetch("/api/admin/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test-email" }),
      });
      const data = (await res.json()) as { ok?: boolean; to?: string; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Test email failed.");
      } else {
        setMessage(`Nodemailer test email sent to ${data.to}.`);
      }
    } catch {
      setError("Network error while sending test email.");
    } finally {
      setTestingEmail(false);
    }
  }

  async function runTestAi(provider?: "inception" | "agnes" | "groq") {
    setTestingAi(true);
    setMessage("");
    setError("");
    try {
      const res = await adminFetch("/api/admin/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test-ai", provider }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        summary?: { total: number; valid: number; rateLimited: number; invalid: number; errors: number };
        results?: KeyResult[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "AI key test failed.");
      } else {
        setAiSummary(data.summary || null);
        setAiResults(data.results || []);
        setMessage(`Tested ${data.summary?.total || 0} API keys (${data.summary?.valid || 0} valid).`);
      }
    } catch {
      setError("Network error while testing AI keys.");
    } finally {
      setTestingAi(false);
    }
  }

  async function deleteBrief(id: string) {
    setDeletingBriefId(id);
    setError("");
    try {
      const res = await adminFetch(`/api/admin/briefs?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await res.json() as { ok?: boolean; error?: string; firestoreConfigured?: boolean };
      if (!res.ok || !data.ok) {
        setError(data.error || "Failed to delete brief. Refresh and retry.");
      } else {
        setBriefs((prev) => prev.filter((b) => b.id !== id));
        setMessage(data.firestoreConfigured ? "Brief deleted from Firestore and local storage." : "Brief deleted from local storage. Firestore is not configured.");
      }
    } catch {
      setError("Network error while deleting brief.");
    } finally {
      setDeletingBriefId(null);
    }
  }

  async function wipeAllBriefs() {
    if (wipingBriefs || briefs.length === 0) return;
    if (!window.confirm("Permanently delete ALL submitted briefs? The dashboard shows only the most recent 100. This cannot be undone.")) return;
    setWipingBriefs(true);
    setError("");
    try {
      const res = await adminFetch("/api/admin/briefs?all=1", { method: "DELETE" });
      const data = await res.json() as { ok?: boolean; error?: string; firestoreConfigured?: boolean };
      if (!res.ok || !data.ok) {
        setError(data.error || "Failed to wipe briefs. Refresh and retry.");
      } else {
        setBriefs([]);
        setMessage(data.firestoreConfigured ? "All submitted briefs deleted from Firestore and local storage." : "Local briefs deleted. Firestore is not configured and was not checked.");
      }
    } catch {
      setError("Network error while wiping briefs.");
    } finally {
      setWipingBriefs(false);
    }
  }

  async function savePricingOffer() {
    setSavingOffer(true);
    setMessage("");
    setError("");
    try {
      const res = await adminFetch("/api/admin/pricing-offer", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(offerDraft),
      });
      const data = (await res.json()) as { ok?: boolean; offer?: PricingOfferDraft; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Failed to save pricing offer.");
      } else {
        if (data.offer) setOfferDraft({ ...DEFAULT_OFFER_DRAFT, ...data.offer });
        setMessage(offerDraft.active ? "Holiday/Promo offer is now LIVE on /api/pricing/offer." : "Promo offer saved (currently inactive).");
      }
    } catch {
      setError("Network error while saving pricing offer.");
    } finally {
      setSavingOffer(false);
    }
  }

  async function sendChat() {
    const prompt = chatInput.trim();
    if (!prompt || chatBusy) return;
    setChatInput("");
    const nextHistory = [...chatMessages, { role: "user" as const, content: prompt }];
    setChatMessages(nextHistory);
    setChatBusy(true);
    setError("");
    try {
      const res = await adminFetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
          preferredProvider: chatProvider || undefined,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; content?: string; provider?: string; model?: string; keyMask?: string; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "AI chat request failed.");
      } else {
        setChatMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.content || "", meta: `${data.provider} · ${data.model} (${data.keyMask})` },
        ]);
      }
    } catch {
      setError("Network error while contacting AI studio.");
    } finally {
      setChatBusy(false);
    }
  }

  if (authenticated === false) {
    return (
      <section className={s.panel} style={{ marginTop: 18 }}>
        <div className={s.panelHead}>
          <div>
            <h2>Backend services locked</h2>
            <p>Sign in with your authorized Google account to manage Cloudinary, Nodemailer SMTP, and AI keys.</p>
          </div>
          <ShieldAlert size={20} />
        </div>
        <Link href="/admin" className={s.primary} style={{ display: "inline-flex", width: "fit-content" }}>
          Unlock at /admin <ArrowUpRight size={15} />
        </Link>
      </section>
    );
  }

  return (
    <section className={s.panel} style={{ marginTop: 18 }}>
      <div className={s.panelHead}>
        <div>
          <span className={s.kicker}>LIVE BACKEND · DIAGNOSTICS</span>
          <h2>Cloudinary, Nodemailer &amp; AI Keys</h2>
          <p>Server-side status for media uploads, SMTP email delivery, and multi-provider AI fallback.</p>
        </div>
        <button type="button" className={s.secondary} onClick={() => void load()}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <AdminClientUpdates />
      {message && (
        <p role="status" style={{ margin: "0 0 12px", padding: "10px 12px", borderRadius: 10, background: "#e8f5ee", color: "#14532d", fontSize: 13, fontWeight: 600 }}>
          {message}
        </p>
      )}
      {error && (
        <p role="alert" style={{ margin: "0 0 12px", padding: "10px 12px", borderRadius: 10, background: "#fee2e2", color: "#991b1b", fontSize: 13, fontWeight: 600 }}>
          {error}
        </p>
      )}

      {status && (
        <div style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
            <div className={s.backupBox} style={{ margin: 0 }}>
              <h3 style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Cloud size={15} /> Cloudinary ({status.cloudinary.cloudName || "—"})
              </h3>
              <p>
                {status.cloudinary.ok ? "Connected" : `Error: ${status.cloudinary.message}`} · {status.mediaOverrideCount} overridden site pic(s)
              </p>
              <Link href="/admin/media" className={s.secondary}>
                <ImageIcon size={14} /> Manage site pics <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className={s.backupBox} style={{ margin: 0 }}>
              <h3 style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Flame size={15} /> Firebase ({status.firebase?.projectId || "altraware-tech"})
              </h3>
              <p>
                {status.firebase?.ok
                  ? "Firestore & Admin Auth connected"
                  : "Not connected — check FIREBASE_SERVICE_ACCOUNT_JSON in Vercel"}
              </p>
              <Link href="/portal" className={s.secondary}>
                Client portal <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className={s.backupBox} style={{ margin: 0 }}>
              <h3 style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Mail size={15} /> Nodemailer SMTP
              </h3>
              <p>
                {status.smtp.ok ? `Ready (${status.smtp.host})` : `Error: ${status.smtp.message}`}
              </p>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button type="button" className={s.secondary} disabled={testingEmail} onClick={() => void runTestEmail()}>
                  <Send size={14} /> {testingEmail ? "Sending..." : "Send test email"}
                </button>
                <Link href="/admin/email-preview" className={s.secondary}>
                  Email template <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>

            <div className={s.backupBox} style={{ margin: 0 }}>
              <h3 style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Cpu size={15} /> AI Key Pools
              </h3>
              <p>
                {status.aiProviders.map((p) => `${p.id}: ${p.keyCount}`).join(" · ")}
              </p>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button type="button" className={s.secondary} disabled={testingAi} onClick={() => void runTestAi()}>
                  <CheckCircle2 size={14} /> {testingAi ? "Testing..." : "Test all keys"}
                </button>
                <button type="button" className={s.secondary} disabled={testingAi} onClick={() => void runTestAi("groq")}>
                  Test Groq
                </button>
              </div>
            </div>
          </div>

          {aiSummary && aiResults && (
            <div className={s.backupBox} style={{ margin: 0 }}>
              <h3>
                AI Key Test Results ({aiSummary.valid}/{aiSummary.total} valid · {aiSummary.rateLimited} rate-limited · {aiSummary.invalid} invalid · {aiSummary.errors} error)
              </h3>
              <div style={{ display: "grid", gap: 6, maxHeight: 240, overflow: "auto", marginTop: 8 }}>
                {aiResults.map((r, idx) => (
                  <div
                    key={`${r.provider}-${r.keyMask}-${idx}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                      fontSize: 12,
                      padding: "6px 10px",
                      borderRadius: 8,
                      background: "rgba(0,0,0,0.03)",
                    }}
                  >
                    <span>
                      <strong>{r.provider.toUpperCase()}</strong> · <code>{r.keyMask}</code> ({r.model})
                    </span>
                    <span
                      style={{
                        fontWeight: 700,
                        color: r.status === "valid" ? "#15803d" : r.status === "rate_limited" ? "#b45309" : "#b91c1c",
                      }}
                    >
                      {r.status} ({r.latencyMs}ms)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className={s.backupBox} style={{ margin: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
              <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: 6 }}>
                <Tag size={15} /> Holiday / Promo Offer (<code>/api/pricing/offer</code>)
              </h3>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700 }}>
                <input
                  type="checkbox"
                  checked={offerDraft.active}
                  onChange={(e) => setOfferDraft((prev) => ({ ...prev, active: e.target.checked }))}
                />
                Active on site
              </label>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 8, marginBottom: 10 }}>
              <input
                type="text"
                value={offerDraft.badge}
                onChange={(e) => setOfferDraft((prev) => ({ ...prev, badge: e.target.value }))}
                placeholder="Badge (e.g. HOLIDAY OFFER)"
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #d5c8bc", fontSize: 12 }}
              />
              <input
                type="text"
                value={offerDraft.title}
                onChange={(e) => setOfferDraft((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Title"
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #d5c8bc", fontSize: 12 }}
              />
              <input
                type="number"
                value={offerDraft.originalPriceTzs}
                onChange={(e) => setOfferDraft((prev) => ({ ...prev, originalPriceTzs: Number(e.target.value) || 0 }))}
                placeholder="Original TZS"
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #d5c8bc", fontSize: 12 }}
              />
              <input
                type="number"
                value={offerDraft.offerPriceTzs}
                onChange={(e) => setOfferDraft((prev) => ({ ...prev, offerPriceTzs: Number(e.target.value) || 0 }))}
                placeholder="Offer TZS"
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #d5c8bc", fontSize: 12 }}
              />
              <input
                type="date"
                value={offerDraft.validUntil}
                onChange={(e) => setOfferDraft((prev) => ({ ...prev, validUntil: e.target.value }))}
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #d5c8bc", fontSize: 12 }}
              />
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input
                type="text"
                value={offerDraft.note}
                onChange={(e) => setOfferDraft((prev) => ({ ...prev, note: e.target.value }))}
                placeholder="Short offer note..."
                style={{ flex: 1, minWidth: 180, padding: "8px 10px", borderRadius: 8, border: "1px solid #d5c8bc", fontSize: 12 }}
              />
              <button type="button" className={s.primary} disabled={savingOffer} onClick={() => void savePricingOffer()}>
                {savingOffer ? "Saving..." : "Save Offer"}
              </button>
            </div>
          </div>

          <div className={s.backupBox} style={{ margin: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
              <h3 style={{ margin: 0 }}>Studio AI Assistant (Live API Keys)</h3>
              <select
                value={chatProvider}
                onChange={(e) => setChatProvider(e.target.value as "" | "inception" | "agnes" | "groq")}
                style={{ padding: "5px 10px", borderRadius: 8, border: "1px solid #d5c8bc", fontSize: 12 }}
              >
                <option value="">Auto Fallback (Inception → Agnes → Groq)</option>
                <option value="inception">Inception (Mercury 2.5)</option>
                <option value="agnes">Agnes AI (3.0 Flash)</option>
                <option value="groq">Groq (GPT-OSS 20B)</option>
              </select>
            </div>
            <div style={{ display: "grid", gap: 8, maxHeight: 260, overflow: "auto", marginBottom: 10 }}>
              {chatMessages.map((m, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: "9px 12px",
                    borderRadius: 10,
                    fontSize: 13,
                    lineHeight: 1.5,
                    background: m.role === "user" ? "#141719" : "rgba(0,0,0,0.04)",
                    color: m.role === "user" ? "#fff" : "inherit",
                  }}
                >
                  <div style={{ whiteSpace: "pre-wrap" }}>{m.content}</div>
                  {m.meta && <div style={{ fontSize: 10, opacity: 0.7, marginTop: 4 }}>{m.meta}</div>}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void sendChat(); } }}
                placeholder="Ask AI to draft a proposal, email, or estimate..."
                style={{ flex: 1, minWidth: 0, padding: "9px 12px", borderRadius: 10, border: "1px solid #d5c8bc", fontSize: 13 }}
              />
              <button type="button" className={s.primary} disabled={chatBusy || !chatInput.trim()} onClick={() => void sendChat()}>
                <Send size={14} /> {chatBusy ? "..." : "Ask AI"}
              </button>
            </div>
          </div>

          <div className={s.backupBox} style={{ margin: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
              <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: 6 }}>
                <Tag size={15} /> Holiday / Promo Offer (<code>/api/pricing/offer</code>)
              </h3>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700 }}>
                <input
                  type="checkbox"
                  checked={offerDraft.active}
                  onChange={(e) => setOfferDraft((prev) => ({ ...prev, active: e.target.checked }))}
                />
                Active on site
              </label>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 8, marginBottom: 10 }}>
              <input
                type="text"
                value={offerDraft.badge}
                onChange={(e) => setOfferDraft((prev) => ({ ...prev, badge: e.target.value }))}
                placeholder="Badge (e.g. HOLIDAY OFFER)"
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #d5c8bc", fontSize: 12 }}
              />
              <input
                type="text"
                value={offerDraft.title}
                onChange={(e) => setOfferDraft((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Title"
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #d5c8bc", fontSize: 12 }}
              />
              <input
                type="number"
                value={offerDraft.originalPriceTzs}
                onChange={(e) => setOfferDraft((prev) => ({ ...prev, originalPriceTzs: Number(e.target.value) || 0 }))}
                placeholder="Original TZS"
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #d5c8bc", fontSize: 12 }}
              />
              <input
                type="number"
                value={offerDraft.offerPriceTzs}
                onChange={(e) => setOfferDraft((prev) => ({ ...prev, offerPriceTzs: Number(e.target.value) || 0 }))}
                placeholder="Offer TZS"
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #d5c8bc", fontSize: 12 }}
              />
              <input
                type="date"
                value={offerDraft.validUntil}
                onChange={(e) => setOfferDraft((prev) => ({ ...prev, validUntil: e.target.value }))}
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #d5c8bc", fontSize: 12 }}
              />
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input
                type="text"
                value={offerDraft.note}
                onChange={(e) => setOfferDraft((prev) => ({ ...prev, note: e.target.value }))}
                placeholder="Short offer note..."
                style={{ flex: 1, minWidth: 180, padding: "8px 10px", borderRadius: 8, border: "1px solid #d5c8bc", fontSize: 12 }}
              />
              <button type="button" className={s.primary} disabled={savingOffer} onClick={() => void savePricingOffer()}>
                {savingOffer ? "Saving..." : "Save Offer"}
              </button>
            </div>
          </div>

          <div className={s.backupBox} style={{ margin: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
              <h3 style={{ margin: 0 }}>Submitted Contact Briefs (latest {briefs.length})</h3>
              {briefs.length > 0 && (
                <button
                  type="button"
                  className={s.secondary}
                  disabled={wipingBriefs}
                  onClick={() => void wipeAllBriefs()}
                  style={{ color: "#b91c1c" }}
                >
                  <Trash2 size={14} /> {wipingBriefs ? "Wiping..." : "Wipe all"}
                </button>
              )}
            </div>
            <p>Briefs are enquiries, separate from projects. Check Projects for a manually created duplicate before creating a lead. The brief stays here; budget ranges are not project prices.</p>
            {!canConvert && <p>Wait until the cloud workspace is saved before creating a lead.</p>}
            {briefs.length === 0 ? (
              <p>No project briefs submitted via /contact yet.</p>
            ) : (
              <div style={{ display: "grid", gap: 8, maxHeight: 240, overflow: "auto" }}>
                {briefs.slice(0, 20).map((b) => (
                  <div
                    key={b.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      fontSize: 12,
                      padding: "8px 10px",
                      borderRadius: 8,
                      background: "rgba(0,0,0,0.03)",
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <strong>{b.name}</strong> ({b.email} · {b.phone}) — {b.projectType} · {b.budget}
                      <div style={{ opacity: 0.75, marginTop: 2 }}>
                        {new Date(b.createdAt).toLocaleString()} · Client email: {b.clientEmailSent ? "Sent" : "No"} · Admin email: {b.adminEmailSent ? "Sent" : "No"}
                      </div>
                    </div>
                    <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
                    <button type="button" className={s.secondary} disabled={!canConvert || convertedBriefs.includes(briefProjectId(b.id))} onClick={() => onConvertBrief?.(b)}>{convertedBriefs.includes(briefProjectId(b.id)) ? "Lead created" : "Create lead"}</button>
                    <button
                      type="button"
                      aria-label={`Delete brief from ${b.name}`}
                      disabled={deletingBriefId === b.id}
                      onClick={() => void deleteBrief(b.id)}
                      style={{
                        flexShrink: 0,
                        padding: "5px 8px",
                        borderRadius: 7,
                        border: "1px solid #fecaca",
                        background: "#fff",
                        color: "#b91c1c",
                        cursor: "pointer",
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
