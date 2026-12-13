import crypto from "node:crypto";

/** Keep a stable, separate 32-byte key in server-only configuration; never put it in the client. */
export function workspaceEncryptionKey(): Buffer | null {
  const raw = process.env.ADMIN_WORKSPACE_ENCRYPTION_KEY?.trim() ?? "";
  if (!/^[A-Za-z0-9+/_-]{43}=?$/.test(raw)) return null;
  const key = Buffer.from(raw, "base64");
  return key.length === 32 ? key : null;
}

export function encryptWorkspace(json: string, key: Buffer) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(json, "utf8"), cipher.final()]);
  return { v: 1, iv: iv.toString("base64"), ciphertext: ciphertext.toString("base64"), tag: cipher.getAuthTag().toString("base64") };
}

export function decryptWorkspace(value: unknown, key: Buffer): string {
  if (!value || typeof value !== "object") throw new Error("Invalid encrypted workspace.");
  const record = value as Record<string, unknown>;
  if (record.v !== 1 || typeof record.iv !== "string" || typeof record.ciphertext !== "string" || typeof record.tag !== "string") throw new Error("Invalid encrypted workspace.");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(record.iv, "base64"));
  decipher.setAuthTag(Buffer.from(record.tag, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(record.ciphertext, "base64")), decipher.final()]).toString("utf8");
}

export function workspaceDigest(json: string, key: Buffer) {
  const hmacKey = crypto.hkdfSync("sha256", key, Buffer.alloc(0), Buffer.from("altraware-workspace-digest-v1"), 32);
  return crypto.createHmac("sha256", Buffer.from(hmacKey)).update(json).digest("hex");
}
