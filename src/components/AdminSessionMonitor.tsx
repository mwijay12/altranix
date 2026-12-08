"use client";

import { useEffect } from "react";
import { signOutFirebaseClient } from "@/lib/firebase-client";

/** A fixed ten-minute server session, not an inactivity timer. */
export function AdminSessionMonitor() {
  useEffect(() => {
    let active = true;
    let wasAuthenticated = false;
    let timeout: number | undefined;
    let expiring = false;
    let expectedExpiry = 0;
    async function expire() {
      if (expiring) return;
      expiring = true;
      // Another tab may have signed in again since this timer was scheduled.
      try {
        const response = await fetch("/api/admin/auth", { cache: "no-store" });
        if (response.ok) {
          const data = await response.json() as { authenticated?: boolean; expiresAt?: number };
          if (data.authenticated && data.expiresAt && data.expiresAt > Date.now() && data.expiresAt !== expectedExpiry) {
            expiring = false;
            expectedExpiry = data.expiresAt;
            timeout = window.setTimeout(expire, Math.max(0, expectedExpiry - Date.now()));
            return;
          }
        }
      } catch { /* Server authorization still enforces expiry if offline. */ }
      await Promise.allSettled([fetch("/api/admin/auth", { method: "DELETE" }), signOutFirebaseClient()]);
      if (active) window.location.assign("/admin?expired=1");
    }
    async function check() {
      try {
        const response = await fetch("/api/admin/auth", { cache: "no-store" });
        if (!response.ok) return; // A network or server outage must not impersonate logout.
        const data = await response.json() as { authenticated?: boolean; expiresAt?: number };
        if (!active) return;
        if (timeout) window.clearTimeout(timeout);
        if (data.authenticated && data.expiresAt) {
          wasAuthenticated = true;
          expectedExpiry = data.expiresAt;
          timeout = window.setTimeout(expire, Math.max(0, data.expiresAt - Date.now()));
        } else if (wasAuthenticated) {
          await expire();
        }
      } catch { /* Retry at the next check. Server still rejects expired sessions. */ }
    }
    void check();
    const interval = window.setInterval(check, 15_000);
    const onVisibility = () => { if (!document.hidden) void check(); };
    window.addEventListener("altraware:admin-session", check);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      active = false;
      window.clearInterval(interval);
      if (timeout) window.clearTimeout(timeout);
      window.removeEventListener("altraware:admin-session", check);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
  return null;
}
