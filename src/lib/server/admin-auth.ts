import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { verifyAdminFirebaseToken } from "./firebase-admin";

const COOKIE_NAME = "altraware_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function getMasterKey(): string {
  return process.env.ADMIN_MASTER_KEY?.trim() ?? "";
}

function signPayload(payloadB64: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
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
  const secret = getMasterKey();
  if (!secret) throw new Error("ADMIN_MASTER_KEY is not configured.");
  const exp = Date.now() + SESSION_TTL_MS;
  const payloadB64 = Buffer.from(JSON.stringify({ role: "admin", exp }), "utf8").toString("base64url");
  const sig = signPayload(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  const secret = getMasterKey();
  if (!secret || !token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  const expectedSig = signPayload(payloadB64, secret);
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as { exp?: number };
    return typeof decoded.exp === "number" && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export async function getAdminIdentity(): Promise<{ authenticated: boolean; via?: "master_key" | "firebase"; email?: string }> {
  const store = await cookies();
  const cookieToken = store.get(COOKIE_NAME)?.value;
  if (verifySessionToken(cookieToken)) {
    return { authenticated: true, via: "master_key" };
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

export async function setAdminSessionCookie(): Promise<void> {
  const store = await cookies();
  const token = createSessionToken();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
