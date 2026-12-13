import crypto from "node:crypto";

export const SESSION_TTL_MS = 10 * 60 * 1000;
export type SessionPrincipal = { via: "master_key" } | { via: "firebase"; uid: string; email: string };
export type SessionDetails = { principal: SessionPrincipal; issuedAt: number; expiresAt: number };
function sign(payload: string, secret: string): string { return crypto.createHmac("sha256", secret).update(payload).digest("base64url"); }
export function createSignedSession(secret: string, now = Date.now(), expiresAt = now + SESSION_TTL_MS, principal: SessionPrincipal = {via:"master_key"}): string {
  if (!secret) throw new Error("ADMIN_MASTER_KEY is not configured.");
  if (!Number.isSafeInteger(now) || !Number.isSafeInteger(expiresAt) || expiresAt <= now || expiresAt > now + SESSION_TTL_MS) throw new Error("Invalid session expiration.");
  if (principal.via === "firebase" && (!principal.uid || !principal.email || principal.email !== principal.email.trim().toLowerCase())) throw new Error("Invalid session identity.");
  const payload = Buffer.from(JSON.stringify({ v:2, role:"admin", iat:now, exp:expiresAt, principal })).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}
export function verifySessionDetails(token: string | undefined, secret: string, now = Date.now()): SessionDetails | null {
  if (!secret || !token) return null;
  const parts=token.split("."); if(parts.length !== 2)return null;
  const [payload,sig]=parts,a=Buffer.from(sig,"utf8"),b=Buffer.from(sign(payload,secret),"utf8");
  if(a.length!==b.length || !crypto.timingSafeEqual(a,b))return null;
  try {
    const value=JSON.parse(Buffer.from(payload,"base64url").toString("utf8"));
    if(value.v!==2 || value.role!=="admin" || !Number.isSafeInteger(value.iat) || !Number.isSafeInteger(value.exp) || value.iat>now || value.exp<=now || value.exp-value.iat<=0 || value.exp-value.iat>SESSION_TTL_MS)return null;
    const p=value.principal;
    if(!p || (p.via!=="master_key" && p.via!=="firebase"))return null;
    if(p.via==="firebase" && (typeof p.uid!=="string" || !p.uid || typeof p.email!=="string" || !p.email || p.email!==p.email.trim().toLowerCase()))return null;
    return {principal:p.via==="firebase"?{via:"firebase",uid:p.uid,email:p.email}:{via:"master_key"},issuedAt:value.iat,expiresAt:value.exp};
  }catch{return null;}
}
export function verifySignedSession(token: string | undefined, secret: string, now = Date.now()): number | null { return verifySessionDetails(token,secret,now)?.expiresAt ?? null; }
