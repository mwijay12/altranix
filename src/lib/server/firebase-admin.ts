import { cert, getApps, initializeApp, type App, type ServiceAccount } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getMessaging, type Messaging } from "firebase-admin/messaging";

export const ADMIN_FCM_TOPIC = "altraware_admins";

const DEFAULT_ALLOWED_EMAILS = [
  "altrawaretechnology@gmail.com",
  "mwijaydavie@gmail.com",
  "clemencengunda08@gmail.com",
  "davidbyanmwijage@gmail.com",
];

export function getAllowedAdminEmails(): string[] {
  const raw = process.env.ADMIN_ALLOWED_EMAILS?.trim();
  if (!raw) return DEFAULT_ALLOWED_EMAILS;
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

let cachedApp: App | null = null;

function parseServiceAccount(): ServiceAccount | null {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (!raw) return null;
  try {
    const cleaned =
      (raw.startsWith("'") && raw.endsWith("'")) || (raw.startsWith('"') && raw.endsWith('"'))
        ? raw.slice(1, -1)
        : raw;
    const parsed = JSON.parse(cleaned) as Record<string, string>;
    if (typeof parsed.private_key === "string") {
      parsed.private_key = parsed.private_key.replace(/\\n/g, "\n");
    }
    return parsed as unknown as ServiceAccount;
  } catch {
    return null;
  }
}

export function getFirebaseAdminApp(): App | null {
  if (cachedApp) return cachedApp;
  const existing = getApps();
  if (existing.length > 0) {
    cachedApp = existing[0];
    return cachedApp;
  }
  const sa = parseServiceAccount();
  if (!sa) return null;
  cachedApp = initializeApp({
    credential: cert(sa),
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "altraware-tech",
  });
  return cachedApp;
}

export function getFirestoreDb(): Firestore | null {
  const app = getFirebaseAdminApp();
  return app ? getFirestore(app) : null;
}

export function getFirebaseAuth(): Auth | null {
  const app = getFirebaseAdminApp();
  return app ? getAuth(app) : null;
}

export function getFirebaseMessaging(): Messaging | null {
  const app = getFirebaseAdminApp();
  return app ? getMessaging(app) : null;
}

export async function verifyAdminFirebaseToken(idToken: string): Promise<{ email: string; uid: string } | null> {
  const auth = getFirebaseAuth();
  if (!auth || !idToken) return null;
  try {
    const decoded = await auth.verifyIdToken(idToken);
    const email = (decoded.email || "").trim().toLowerCase();
    if (!email || !getAllowedAdminEmails().includes(email)) {
      return null;
    }
    return { email, uid: decoded.uid };
  } catch {
    return null;
  }
}

export async function subscribeTokenToAdminTopic(token: string, email: string): Promise<{ ok: boolean; error?: string }> {
  const messaging = getFirebaseMessaging();
  const db = getFirestoreDb();
  if (!messaging) return { ok: false, error: "Firebase Messaging is not configured." };
  try {
    await messaging.subscribeToTopic([token], ADMIN_FCM_TOPIC);
    if (db) {
      await db.collection("admin_devices").doc(token.slice(0, 32)).set(
        {
          token,
          email,
          topic: ADMIN_FCM_TOPIC,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Topic subscription failed" };
  }
}

export async function sendAdminPushNotification(payload: {
  title: string;
  body: string;
  data?: Record<string, string>;
}): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  const messaging = getFirebaseMessaging();
  if (!messaging) return { ok: false, error: "Firebase Messaging is not configured." };
  try {
    const messageId = await messaging.send({
      topic: ADMIN_FCM_TOPIC,
      notification: {
        title: payload.title,
        body: payload.body,
      },
      data: payload.data,
      android: {
        priority: "high",
        notification: {
          channelId: "altraware_admin_alerts",
          priority: "high",
        },
      },
    });
    return { ok: true, messageId };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "FCM send failed" };
  }
}
