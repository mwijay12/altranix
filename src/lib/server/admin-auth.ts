import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { verifyAdminFirebaseToken } from "./firebase-admin";
import { createSignedSession, SESSION_TTL_MS, verifySignedSession } from "./admin-session";

const COOKIE_NAME = "altraware_admin_session";

function getMasterKey(): string {
  return process.env.ADMIN_MASTER_KEY?.trim() ?? "";
}

export function verifyMasterKey(candidate: string): boolean {
  const expected = getMasterKey();
  if (!expected || !candidate) return false;
  const a = Buffer.from(candidate.trim(), "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createSessionToken(): string {
  return createSignedSession(getMasterKey());
}

export function verifySessionToken(token: string | undefined): boolean {
  return verifySignedSession(token, getMasterKey()) !== null;
}

export async function getAdminIdentity(): Promise<{ authenticated: boolean; via?: "master_key" | "firebase"; email?: string; expiresAt?: number }> {
  const store = await cookies();
  const cookieToken = store.get(COOKIE_NAME)?.value;
  const expiresAt = verifySignedSession(cookieToken, getMasterKey());
  if (expiresAt !== null) {
    return { authenticated: true, via: "master_key", expiresAt };
  }

  const reqHeaders = await headers();
  const authHeader = reqHeaders.get("authorization") || reqHeaders.get("Authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    const idToken = authHeader.slice(7).trim();
    const verified = await verifyAdminFirebaseToken(idToken);
    if (verified) {
      return { authenticated: true, via: "firebase", email: verified.email };
    }
  }

  const masterHeader = reqHeaders.get("x-admin-master-key") || "";
  if (masterHeader && verifyMasterKey(masterHeader)) {
    return { authenticated: true, via: "master_key" };
  }

  return { authenticated: false };
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const id = await getAdminIdentity();
  return id.authenticated;
}

export async function setAdminSessionCookie(expiresAt?: number): Promise<void> {
  const store = await cookies();
  const now = Date.now();
  const token = expiresAt === undefined ? createSessionToken() : createSignedSession(getMasterKey(), now, Math.min(expiresAt, now + SESSION_TTL_MS));
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.max(0, Math.floor(((expiresAt ?? now + SESSION_TTL_MS) - now) / 1000)),
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
