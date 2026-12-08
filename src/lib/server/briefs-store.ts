import { randomUUID } from "node:crypto";
import { getFirestoreDb } from "./firebase-admin";
import { persistFirestoreBrief } from "./firestore-brief-write";
import { deleteAllFirestoreBriefs } from "./delete-firestore-briefs";
import { readJsonStore, writeJsonStoreStrict } from "./json-store";

export type StoredBrief = {
  id: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  projectType: string;
  budget: string;
  timeline: string;
  notes: string;
  clientEmailSent: boolean;
  adminEmailSent: boolean;
  createdAt: string;
};

const STORE_FILE = "briefs.json";

function briefsDatabase() {
  const db = getFirestoreDb();
  if (!db && (process.env.NODE_ENV === "production" || process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim())) {
    throw new Error("Brief storage unavailable. Please try again later.");
  }
  return db;
}

export async function listStoredBriefs(): Promise<StoredBrief[]> {
  const db = briefsDatabase();
  if (!db) return readJsonStore<StoredBrief[]>(STORE_FILE, []);
  const snap = await db.collection("briefs").orderBy("createdAt", "desc").limit(100).get();
  return snap.docs.map((d) => ({ ...(d.data() as StoredBrief), id: d.id }));
}

export async function listBriefsByEmail(email: string): Promise<StoredBrief[]> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return [];
  const db = briefsDatabase();
  if (!db) {
    const local = await readJsonStore<StoredBrief[]>(STORE_FILE, []);
    return local.filter((b) => b.email.trim().toLowerCase() === normalized);
  }
  const snap = await db.collection("briefs").where("email", "==", normalized).limit(50).get();
  return snap.docs.map((d) => ({ ...(d.data() as StoredBrief), id: d.id }))
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
}

export async function saveStoredBrief(entry: Omit<StoredBrief, "id" | "createdAt">): Promise<StoredBrief> {
  const item: StoredBrief = { ...entry, email: entry.email.trim().toLowerCase(), id: `brief-${randomUUID()}`, createdAt: new Date().toISOString() };
  const db = briefsDatabase();
  if (db) {
    await persistFirestoreBrief(db, item);
  } else {
    const briefs = await readJsonStore<StoredBrief[]>(STORE_FILE, []);
    await writeJsonStoreStrict(STORE_FILE, [item, ...briefs].slice(0, 200));
  }
  return item;
}

export async function updateBriefDeliveryStatus(id: string, status: { clientEmailSent: boolean; adminEmailSent: boolean }): Promise<void> {
  const db = briefsDatabase();
  if (db) {
    await db.collection("briefs").doc(id).update(status);
  } else {
    const briefs = await readJsonStore<StoredBrief[]>(STORE_FILE, []);
    const idx = briefs.findIndex((b) => b.id === id);
    if (idx !== -1) {
      briefs[idx] = { ...briefs[idx], ...status };
      await writeJsonStoreStrict(STORE_FILE, briefs);
    }
  }
}

export async function deleteStoredBrief(id: string): Promise<{ firestoreConfigured: boolean }> {
  const db = briefsDatabase();
  if (db) await db.collection("briefs").doc(id).delete();
  const briefs = await readJsonStore<StoredBrief[]>(STORE_FILE, []);
  if (briefs.some((brief) => brief.id === id)) {
    await writeJsonStoreStrict(STORE_FILE, briefs.filter((brief) => brief.id !== id));
  }
  return { firestoreConfigured: Boolean(db) };
}

export async function wipeStoredBriefs(): Promise<{ deletedFirestore: number; deletedLocal: number; firestoreConfigured: boolean }> {
  const db = briefsDatabase();
  const deletedFirestore = db ? await deleteAllFirestoreBriefs(db) : 0;
  const briefs = await readJsonStore<StoredBrief[]>(STORE_FILE, []);
  if (briefs.length) await writeJsonStoreStrict(STORE_FILE, []);
  return { deletedFirestore, deletedLocal: briefs.length, firestoreConfigured: Boolean(db) };
}
