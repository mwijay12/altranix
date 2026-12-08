"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BriefcaseBusiness, ImageIcon, KeyRound, Lock, LogOut, ShieldCheck, Users } from "lucide-react";
import { consumeGoogleRedirectToken, signInWithGooglePopup, signOutFirebaseClient } from "@/lib/firebase-client";
import { MaskedLineReveal, StaggerGroup, StaggerItem } from "./kinetic-primitives";
import { STAGGER } from "@/lib/motion";
import styles from "./pro-sign-in-animation.module.css";

const ringSizes = [300, 372, 452, 542, 644, 758, 884, 1000];

/** Parse a JSON response without throwing on empty/non-JSON error bodies. */
async function readAuthJson(res: Response): Promise<{ ok?: boolean; error?: string }> {
  try {
    return (await res.json()) as { ok?: boolean; error?: string };
  } catch {
    return {};
  }
}

export function Component() {
  const portalRef = useRef<HTMLDivElement>(null);
  const gradientId = useId();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [masterKey, setMasterKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showWelcomeToast, setShowWelcomeToast] = useState(false);

  useEffect(() => {
    if (!showWelcomeToast) return;
    const timer = window.setTimeout(() => setShowWelcomeToast(false), 3500);
    return () => window.clearTimeout(timer);
  }, [showWelcomeToast]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { authenticated?: boolean }) => {
        if (active) setAuthenticated(Boolean(data.authenticated));
      })
      .catch(() => {
        if (active) setAuthenticated(false);
      });

    consumeGoogleRedirectToken()
      .then(async (idToken) => {
        if (!active || !idToken) return;
        setBusy(true);
        const res = await fetch("/api/admin/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
        });
        const data = await readAuthJson(res);
        if (!active) return;
        if (!res.ok || !data.ok) {
          await signOutFirebaseClient().catch(() => {});
          setError(data.error || `Server error (${res.status}) during Google sign-in.`);
        } else {
          setAuthenticated(true);
          window.dispatchEvent(new Event("altraware:admin-session"));
          setShowWelcomeToast(true);
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Google sign-in failed.");
      })
      .finally(() => {
        if (active) setBusy(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const portal = portalRef.current;
    if (!portal) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(pointer: fine)");
    let frame = 0, px = 0, py = 0, targetX = 0, targetY = 0;
    const animate = () => {
      px += (targetX - px) * 0.08; py += (targetY - py) * 0.08;
      portal.style.setProperty("--tx", `${px * -14}px`); portal.style.setProperty("--ty", `${py * -10}px`);
      if (Math.abs(targetX - px) + Math.abs(targetY - py) > 0.002) frame = requestAnimationFrame(animate); else frame = 0;
    };
    const onMove = (event: PointerEvent) => {
      if (reduced.matches || !fine.matches) return;
      targetX = (event.clientX / window.innerWidth) * 2 - 1; targetY = (event.clientY / window.innerHeight) * 2 - 1;
      if (!frame) frame = requestAnimationFrame(animate);
    };
    const reset = () => { cancelAnimationFrame(frame); frame = 0; portal.style.removeProperty("--tx"); portal.style.removeProperty("--ty"); };
    window.addEventListener("pointermove", onMove, { passive: true }); reduced.addEventListener("change", reset);
    return () => { window.removeEventListener("pointermove", onMove); reduced.removeEventListener("change", reset); cancelAnimationFrame(frame); };
  }, []);

  async function handleSignIn(event: FormEvent) {
    event.preventDefault();
    if (!masterKey.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: masterKey.trim() }),
      });
      const data = await readAuthJson(res);
      if (!res.ok || !data.ok) {
        setError(
          data.error ||
            (res.status >= 500
              ? `Server error (${res.status}). Please try again in a moment.`
              : "Invalid master key."),
        );
      } else {
        setAuthenticated(true);
          window.dispatchEvent(new Event("altraware:admin-session"));
        setShowWelcomeToast(true);
        setMasterKey("");
      }
    } catch {
      setError("Network error while verifying key.");
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleSignIn() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await signInWithGooglePopup();
      if (!result) return;
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: result.idToken }),
      });
      const data = await readAuthJson(res);
      if (!res.ok || !data.ok) {
        await signOutFirebaseClient().catch(() => {});
        setError(
          data.error ||
            (res.status >= 500
              ? `Server error (${res.status}). The server could not verify your Google sign-in — please try the master key.`
              : "Google account is not authorized for Admin."),
        );
      } else {
        setAuthenticated(true);
          window.dispatchEvent(new Event("altraware:admin-session"));
        setShowWelcomeToast(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in cancelled or failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    setBusy(true);
    try {
      await Promise.all([
        fetch("/api/admin/auth", { method: "DELETE" }),
        signOutFirebaseClient().catch(() => {}),
      ]);
      setAuthenticated(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={portalRef} className={styles.page}>
      <div className={styles.glow} aria-hidden="true" />
      <svg className={styles.rings} viewBox="0 0 2000 2000" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#ffbb75" />
            <stop offset=".55" stopColor="#e84a27" />
            <stop offset="1" stopColor="#71351d" />
          </linearGradient>
        </defs>
        {ringSizes.map((radius, index) => (
          <g key={radius}>
            <circle className={styles.base} cx="1000" cy="1000" r={radius} />
            <circle
              className={`${styles.arc} ${index % 2 ? styles.reverse : ""}`}
              cx="1000"
              cy="1000"
              r={radius}
              pathLength="100"
              stroke={`url(#${gradientId})`}
              strokeDasharray={`${9 + (index % 3) * 5} ${91 - (index % 3) * 5}`}
              style={{ animationDuration: `${38 + index * 12}s`, animationDelay: `${-index * 7.3}s` }}
            />
          </g>
        ))}
      </svg>

      <header className={styles.top}>
        <Link href="/#top" className={styles.brand}>
          <span className={styles.logo}>
            <img src="/altraware-logo.png" width="36" height="26" alt="" />
          </span>
          <strong>
            altraware<span>.</span>
          </strong>
        </Link>
        <Link href="/#top" className={styles.back}>
          <ArrowLeft size={16} /> Back to site
        </Link>
      </header>

      <main className={styles.main}>
        <span className={styles.eyebrow}>ALTRAWARE · ADMIN CONSOLE</span>
        <h1 aria-label="Good work starts here.">
          <MaskedLineReveal onMount lines={["Good work", <em key="start">starts here.</em>]} />
        </h1>
        <p className={styles.intro}>Manage site media via Cloudinary, review client briefs, and monitor SMTP & AI engines.</p>

        {authenticated ? (
          <>
            {showWelcomeToast && (
              <div
                role="status"
                className={styles.notice}
                style={{
                  position: "fixed",
                  top: 20,
                  right: 20,
                  zIndex: 50,
                  maxWidth: 360,
                  margin: 0,
                  borderColor: "#10b98188",
                  background: "#11221bf2",
                  color: "#bbf7d0",
                  boxShadow: "0 16px 40px rgba(0,0,0,0.45)",
                }}
              >
                <ShieldCheck size={19} aria-hidden="true" />
                <p>
                  <strong>Admin session active.</strong> Workspace &amp; tools unlocked for 10 minutes.
                </p>
              </div>
            )}
            <StaggerGroup className={styles.choices} stagger={STAGGER.base}>
              <StaggerItem>
                <Link href="/admin/workspace" className={styles.choice}>
                  <span className={styles.choiceIcon}><BriefcaseBusiness size={20} /></span>
                  <span><strong>Studio workspace</strong><small>Projects, client briefs, Nodemailer & AI key diagnostics</small></span>
                  <ArrowUpRight size={19} />
                </Link>
              </StaggerItem>
              <StaggerItem>
                <Link href="/admin/media" className={styles.choice}>
                  <span className={styles.choiceIcon}><ImageIcon size={20} /></span>
                  <span><strong>Site media &amp; Cloudinary</strong><small>View all website images and upload replacements</small></span>
                  <ArrowUpRight size={19} />
                </Link>
              </StaggerItem>
              <StaggerItem>
                <Link href="/portal" className={styles.choice}>
                  <span className={styles.choiceIcon}><Users size={20} /></span>
                  <span><strong>Client portal</strong><small>Preview a sample project journey</small></span>
                  <ArrowUpRight size={19} />
                </Link>
              </StaggerItem>
            </StaggerGroup>
            <div style={{ marginTop: 18 }}>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={busy}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 16px",
                  borderRadius: 12,
                  border: "1px solid #ffffff28",
                  background: "transparent",
                  color: "#e0d9d3",
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                <LogOut size={15} /> Sign out
              </button>
            </div>
          </>
        ) : (
          <div style={{ marginTop: 24, display: "grid", gap: 14 }}>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={busy || authenticated === null}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                minHeight: 50,
                borderRadius: 14,
                border: "1px solid #ffffff38",
                background: "#fff",
                color: "#141719",
                fontWeight: 700,
                fontSize: 14,
                cursor: busy ? "wait" : "pointer",
              }}
            >
              <span>Continue with Google (Team Account)</span>
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#9e948e", fontSize: 11 }}>
              <span style={{ flex: 1, height: 1, background: "#ffffff20" }} />
              <span>OR MASTER KEY</span>
              <span style={{ flex: 1, height: 1, background: "#ffffff20" }} />
            </div>

            <form onSubmit={handleSignIn} style={{ display: "grid", gap: 12 }}>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "0 14px",
                  minHeight: 52,
                  borderRadius: 14,
                  border: "1px solid #ffffff30",
                  background: "#151719e8",
                }}
              >
                <KeyRound size={18} style={{ color: "#ff9b71", flexShrink: 0 }} />
                <input
                  type="password"
                  value={masterKey}
                  onChange={(e) => setMasterKey(e.target.value)}
                  placeholder="Enter ADMIN_MASTER_KEY"
                  autoComplete="current-password"
                  style={{
                    width: "100%",
                    background: "transparent",
                    border: 0,
                    outline: 0,
                    color: "#fff",
                    fontSize: 15,
                  }}
                />
              </label>
              {error && (
                <p role="alert" style={{ margin: 0, color: "#fca5a5", fontSize: 13 }}>
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={busy || authenticated === null}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  minHeight: 48,
                  borderRadius: 14,
                  border: 0,
                  background: "#e84a27",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: busy ? "wait" : "pointer",
                }}
              >
                <Lock size={16} />
                {busy ? "Verifying..." : "Unlock with Master Key"}
              </button>
              <p className={styles.caption}>Authorized Google team emails or ADMIN_MASTER_KEY.</p>
            </form>
          </div>
        )}
      </main>

      <footer className={styles.foot}>
        <span>Dar es Salaam · Tanzania</span>
        <span>Mizizi ya nyumbani. Ufundi wa dunia.</span>
      </footer>
    </div>
  );
}
export default Component;
