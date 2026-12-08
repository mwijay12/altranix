import crypto from "node:crypto";

export const SESSION_TTL_MS = 10 * 60 * 1000;

function sign(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createSignedSession(secret: string, now = Date.now(), expiresAt = now + SESSION_TTL_MS): string {
  if (!secret) throw new Error("ADMIN_MASTER_KEY is not configured.");
  if (!Number.isFinite(expiresAt) || expiresAt <= now || expiresAt > now + SESSION_TTL_MS) throw new Error("Invalid session expiration.");
  const payload = Buffer.from(JSON.stringify({ role: "admin", iat: now, exp: expiresAt })).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}

export function verifySignedSession(token: string | undefined, secret: string, now = Date.now()): number | null {
  if (!secret || !token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(sign(payload, secret), "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { role?: string; iat?: number; exp?: number };
    if (decoded.role !== "admin" || typeof decoded.iat !== "number" || typeof decoded.exp !== "number" || decoded.iat > now || decoded.exp <= now || (decoded.exp - decoded.iat <= 0 || decoded.exp - decoded.iat > SESSION_TTL_MS)) return null;
    return decoded.exp;
  } catch { return null; }
}
