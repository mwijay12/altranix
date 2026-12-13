/** Policies are applied only after Firebase has cryptographically verified the ID token. */
export function verifiedEmail(token: { email?: unknown; email_verified?: unknown }): string | null {
  if (token.email_verified !== true || typeof token.email !== "string") return null;
  return token.email.trim().toLowerCase() || null;
}

export function recentAdminAuthentication(authTime: unknown, nowMs = Date.now()): boolean {
  if (typeof authTime !== "number" || !Number.isFinite(authTime)) return false;
  const ageMs = nowMs - authTime * 1000;
  return ageMs >= 0 && ageMs < 10 * 60 * 1000;
}
