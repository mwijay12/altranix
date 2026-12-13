"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, type User } from "firebase/auth";
import AuthSectionOne from "./auth-section-1";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Circle, LogOut, MessageCircle, ShieldCheck } from "lucide-react";
import { SITE_INFO } from "@/data/altraware";
import { consumeGoogleRedirectToken, getFirebaseClientAuth, signInWithGooglePopup, signOutFirebaseClient } from "@/lib/firebase-client";
import { PortalContracts } from "./portal-contracts";
import { ClientUpdates } from "./client-updates";
import { MaskedLineReveal, StaggerGroup, StaggerItem } from "@/components/ui/kinetic-primitives";
import { STAGGER } from "@/lib/motion";
import styles from "@/app/portal/portal.module.css";

type ClientBrief = {
  id: string;
  name: string;
  projectType: string;
  budget: string;
  timeline: string;
  notes: string;
  createdAt: string;
};

const stages = [
  { title: "Discovery & scope", detail: "We define the problem, goals and project plan together.", state: "Complete" },
  { title: "Design & prototype", detail: "Review the proposed direction and share feedback.", state: "In review" },
  { title: "Build & test", detail: "The approved experience becomes a working product.", state: "Upcoming" },
  { title: "Launch & handover", detail: "We prepare the launch and hand over the essentials.", state: "Upcoming" },
];

export function PortalClient() {
  const [user, setUser] = useState<User | null>(null);
  const [briefs, setBriefs] = useState<ClientBrief[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const auth = getFirebaseClientAuth();
    if (!auth) {
      let mounted=true;
      queueMicrotask(()=>{if(mounted){setAuthReady(true);setError("Sign-in is not configured. Please contact Altraware.");}});
      return ()=>{mounted=false;};
    }
    consumeGoogleRedirectToken().catch((err) => {
      setError(err instanceof Error ? err.message : "Could not complete Google sign-in.");
    });
    let generation = 0;
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      const current = ++generation;
      setUser(nextUser);
      setAuthReady(true);
      setBriefs([]);
      setError("");
      if (!nextUser || !nextUser.emailVerified) { setLoading(false); return; }
      setLoading(true);
      try {
        const token = await nextUser.getIdToken();
        const res = await fetch("/api/portal/briefs", {
          headers: { Authorization: `Bearer ${token}` }, cache: "no-store",
        });
        const data = await res.json() as { briefs?: ClientBrief[]; error?: string };
        if (!active || current !== generation) return;
        if (res.ok) setBriefs(data.briefs || []);
        else setError(data.error || "Could not load your briefs. Please try again.");
      } catch {
        if (active && current === generation) setError("Could not load your briefs. Please try again.");
      } finally {
        if (active && current === generation) setLoading(false);
      }
    });
    return () => { active = false; generation++; unsubscribe(); };
  }, []);

  async function handleGoogleLogin() {
    setError("");
    setLoading(true);
    try {
      const result = await signInWithGooglePopup();
      if (!result) return;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in with Google.");
      setLoading(false);
    }
  }

  async function handleEmail(email: string, password: string, create: boolean) {
    const auth=getFirebaseClientAuth(); if (!auth) { setError("Sign-in is not configured. Please contact Altraware."); return; }
    setError(""); setMessage(""); setLoading(true);
    try {
      if (create) { const result=await createUserWithEmailAndPassword(auth,email,password); await sendEmailVerification(result.user); setMessage("A verification link has been sent. Open it before continuing."); }
      else await signInWithEmailAndPassword(auth,email,password);
    } catch (err) {
      const code = typeof err === "object" && err && "code" in err ? String(err.code) : "";
      if (code === "auth/operation-not-allowed") {
        setError("Email/password sign-in is not enabled in Firebase Authentication yet. Use Google Sign-In or enable Email/Password in Firebase Console.");
      } else if (code === "auth/email-already-in-use") {
        setError("This email is already registered. Sign in instead.");
      } else if (code === "auth/weak-password") {
        setError("Please choose a stronger password (at least 6 characters).");
      } else if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
        setError("Incorrect email or password. Try again or reset your password.");
      } else if (code === "auth/too-many-requests") {
        setError("Too many attempts. Wait a moment and try again.");
      } else {
        setError("Could not complete sign-in. Check your details or try again later.");
      }
    } finally { setLoading(false); }
  }
  async function handleReset(email: string) {
    const auth=getFirebaseClientAuth(); if (!auth || !email) return;
    setError("");setMessage("");setLoading(true);
    try { await sendPasswordResetEmail(auth,email); setMessage("If this email is registered, a password reset link will be sent."); }
    catch { setError("Could not send a reset link. Check the email and try again."); }
    finally { setLoading(false); }
  }
  if (!authReady || !user) return <AuthSectionOne kind="client" onGoogle={()=>void handleGoogleLogin()} onEmail={(email,password,create)=>void handleEmail(email,password,create)} onReset={email=>void handleReset(email)} busy={loading || !authReady} error={error} message={message}/>;
  if (!user.emailVerified) return <AuthSectionOne kind="client" onGoogle={()=>{}} error={error} message={message}><div className="mt-10 space-y-4 text-sm text-black/70">
    <p>Verify <strong>{user.email}</strong> before opening your projects. Check your inbox and spam folder.</p>
    <button type="button" disabled={loading} className="block w-full rounded-xl bg-black px-5 py-4 font-semibold text-white disabled:opacity-50" onClick={async()=>{setLoading(true);try{await user.reload();await user.getIdToken(true);if(user.emailVerified)window.location.reload();else setError("Email not verified yet. Open the link in your email first.");}catch{setError("Could not check verification. Please try again.");}finally{setLoading(false);}}}>I have verified my email</button>
    <button type="button" disabled={loading} className="mr-5 underline" onClick={async()=>{setLoading(true);try{await sendEmailVerification(user);setMessage("Verification email sent.");setError("");}catch{setError("Could not send verification email. Please try again later.");}finally{setLoading(false);}}}>Resend verification</button>
    <button type="button" className="underline" onClick={()=>void signOutFirebaseClient()}>Use another account</button>
  </div></AuthSectionOne>;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/#top" className={styles.brand}>
          <span><img src="/altraware-logo.png" width="32" height="23" alt="" /></span>
          altraware<strong>.</strong>
        </Link>
        <div>
          <span className={styles.demoTag}>{user ? user.email : "CLIENT PORTAL"}</span>
          <Link href="/" className={styles.back}>
            <ArrowLeft size={16} /> Back to site
          </Link>
        </div>
      </header>

      <main className={styles.main}>
        {user ? (
          <div className={styles.notice} style={{ background: "#edf8f1", borderColor: "#9bd7b2", color: "#155734", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <ShieldCheck size={18} />
              <p>
                <strong>Signed in as {user.displayName || user.email}.</strong> Showing briefs linked to <code>{user.email}</code>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signOutFirebaseClient()}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 12px",
                borderRadius: 9,
                border: "1px solid #9bd7b2",
                background: "#fff",
                color: "#155734",
                fontWeight: 600,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              <LogOut size={13} /> Sign out
            </button>
          </div>
        ) : (
          <div className={styles.notice} style={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
            <p>
              <strong>Client Sign In.</strong> Sign in with the Google account you used on your project brief to view your submissions and progress.
            </p>
            <button
              type="button"
              onClick={() => void handleGoogleLogin()}
              disabled={loading}
              style={{
                padding: "9px 16px",
                borderRadius: 10,
                border: 0,
                background: "#141719",
                color: "#fff",
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              {loading ? "Signing in..." : "Sign in with Google"}
            </button>
          </div>
        )}

        {error && (
          <p role="alert" style={{ color: "#b91c1c", fontSize: 13, marginTop: 10 }}>
            {error}
          </p>
        )}

        <div className={styles.hero}>
          <div>
            <p className={styles.kicker}>{user ? "YOUR CLIENT SPACE" : "CLIENT SPACE · ALTRAWARE"}</p>
            <h1 aria-label="Karibu. Let’s make progress.">
              <MaskedLineReveal onMount lines={["Karibu.", <span key="progress" className={styles.heroAccent}>Let’s make progress.</span>]} />
            </h1>
            <p>A clearer view of the journey, from the first brief to the final handover.</p>
          </div>
          <div className={styles.heroMark} aria-hidden="true">
            <svg viewBox="0 0 180 180" fill="none">
              <circle cx="90" cy="90" r="68" />
              <circle cx="90" cy="90" r="43" />
              <path d="M22 90h136M90 22v136M42 42l96 96M138 42L42 138" />
              <circle cx="90" cy="90" r="6" />
            </svg>
          </div>
        </div>

        <StaggerGroup className={styles.grid} stagger={STAGGER.base}>
          <StaggerItem>
            <section className={styles.project}>
              <div className={styles.cardTop}>
                <span>01 / {user ? "YOUR SUBMISSIONS" : "PROJECT OVERVIEW"}</span>
                <span className={styles.status}>{user ? `${briefs.length} BRIEF(S)` : "PREVIEW"}</span>
              </div>
              {user && briefs.length > 0 ? (
                <>
                  <h2>{briefs[0].projectType}</h2>
                  <p>{briefs[0].notes || "Your project brief has been received by the Altraware team."}</p>
                  <div className={styles.projectMeta}>
                    <div><span>BUDGET</span><strong>{briefs[0].budget || "—"}</strong></div>
                    <div><span>TIMELINE</span><strong>{briefs[0].timeline || "—"}</strong></div>
                    <div><span>SUBMITTED</span><strong>{new Date(briefs[0].createdAt).toLocaleDateString()}</strong></div>
                  </div>
                  {briefs.length > 1 && (
                    <div style={{ marginTop: 14, display: "grid", gap: 6 }}>
                      <strong style={{ fontSize: 12 }}>All your briefs ({briefs.length})</strong>
                      {briefs.slice(1).map((b) => (
                        <div key={b.id} style={{ fontSize: 12, padding: "6px 10px", borderRadius: 8, background: "rgba(0,0,0,0.04)" }}>
                          <strong>{b.projectType}</strong> · {b.budget || "—"} · {new Date(b.createdAt).toLocaleDateString()}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <h2>{user ? "No briefs found for this email yet" : "Example website project"}</h2>
                  <p>
                    {user
                      ? "Submit a project brief on /contact using this email address and it will appear here automatically."
                      : "Sign in with Google above or start a new brief to track your project milestones here."}
                  </p>
                  <div className={styles.projectMeta}>
                    <div><span>PROJECT TYPE</span><strong>Website / App</strong></div>
                    <div><span>CURRENT PHASE</span><strong>Discovery &amp; scope</strong></div>
                    <div><span>ACCESS</span><strong>{user ? "Authenticated" : "Guest"}</strong></div>
                  </div>
                </>
              )}
            </section>
          </StaggerItem>

          <StaggerItem>
            <aside className={styles.support}>
              <span className={styles.kicker}>NEED A HAND?</span>
              <h2>Let’s talk about your project.</h2>
              <p>For a real enquiry, reach our team through the project brief or WhatsApp.</p>
              <Link href="/contact" className={styles.primary}>
                Start a project <ArrowUpRight size={17} />
              </Link>
              <a href={SITE_INFO.whatsappUrl} target="_blank" rel="noreferrer" className={styles.secondary}>
                <MessageCircle size={16} /> WhatsApp our team
              </a>
            </aside>
          </StaggerItem>
        </StaggerGroup>

        {user && <ClientUpdates key={`updates-${user.uid}`} user={user}/>}
        {user && <PortalContracts key={user.uid} user={user}/>}

        <section className={styles.timeline}>
          <div className={styles.timelineHead}>
            <div>
              <p className={styles.kicker}>SAMPLE MILESTONE PREVIEW · HOW WE DELIVER</p>
              <h2>Every step, in view.</h2>
            </div>
            <Link href="/process">
              Explore our process <ArrowRight size={16} />
            </Link>
          </div>
          <StaggerGroup as="ul" className={styles.stageList} stagger={STAGGER.base}>
            {stages.map((stage, index) => (
              <StaggerItem as="li" className={index === 1 ? styles.activeStage : undefined} key={stage.title}>
                <div className={`${styles.stageIcon} ${index === 0 ? styles.done : ""}`}>
                  {index === 0 ? <Check size={17} /> : <Circle size={13} />}
                </div>
                <div>
                  <span className={styles.stageNumber}>{String(index + 1).padStart(2, "0")} · {stage.state}</span>
                  <h3>{stage.title}</h3>
                  <p>{stage.detail}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </section>

        <div className={styles.end}>
          <span>ALTRAWARE TECHNOLOGY · DAR ES SALAAM</span>
          <Link href="/contact">
            Contact our team <ArrowUpRight size={14} />
          </Link>
        </div>
      </main>
    </div>
  );
}
