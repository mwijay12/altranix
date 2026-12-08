import { getFirestoreDb } from "./firebase-admin";
import { deleteAllFirestoreBriefs } from "./delete-firestore-briefs";
import { readJsonStore, writeJsonStore, writeJsonStoreStrict } from "./json-store";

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

export async function listStoredBriefs(): Promise<StoredBrief[]> {
  const db = getFirestoreDb();
  if (db) {
    try {
      const snap = await db.collection("briefs").orderBy("createdAt", "desc").limit(100).get();
      if (!snap.empty) {
        return snap.docs.map((d) => ({ ...(d.data() as StoredBrief), id: d.id }));
      }
    } catch {
      // Fall back to local store
    }
  }
  return readJsonStore<StoredBrief[]>(STORE_FILE, []);
}

export async function listBriefsByEmail(email: string): Promise<StoredBrief[]> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return [];
  const db = getFirestoreDb();
  if (db) {
    try {
      const snap = await db.collection("briefs").where("email", "==", normalized).limit(50).get();
      if (!snap.empty) {
        return snap.docs
          .map((d) => ({ ...(d.data() as StoredBrief), id: d.id }))
          .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
      }
    } catch {
      // Fall back to local store
    }
  }
  const local = await readJsonStore<StoredBrief[]>(STORE_FILE, []);
  return local.filter((b) => b.email.trim().toLowerCase() === normalized);
}

export async function saveStoredBrief(entry: Omit<StoredBrief, "id" | "createdAt">): Promise<StoredBrief> {
  const id = `brief-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const item: StoredBrief = {
    ...entry,
    email: entry.email.trim().toLowerCase(),
    id,
    createdAt: new Date().toISOString(),
  };

  const briefs = await readJsonStore<StoredBrief[]>(STORE_FILE, []);
  briefs.unshift(item);
  await writeJsonStore(STORE_FILE, briefs.slice(0, 200));

  const db = getFirestoreDb();
  if (db) {
    await db.collection("briefs").doc(id).set(item).catch(() => {});
  }
  return item;
}

export async function updateBriefDeliveryStatus(
  id: string,
  status: { clientEmailSent: boolean; adminEmailSent: boolean }
): Promise<void> {
  const briefs = await readJsonStore<StoredBrief[]>(STORE_FILE, []);
  const idx = briefs.findIndex((b) => b.id === id);
  if (idx !== -1) {
    briefs[idx] = { ...briefs[idx], ...status };
    await writeJsonStore(STORE_FILE, briefs);
  }
  const db = getFirestoreDb();
  if (db) {
    await db.collection("briefs").doc(id).set(status, { merge: true }).catch(() => {});
  }
}

function deletionDb() {
  const db = getFirestoreDb();
  if (!db && process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim()) {
    throw new Error("Firebase is configured but unavailable.");
  }
  return db;
}

export async function deleteStoredBrief(id: string): Promise<{ firestoreConfigured: boolean }> {
  const db = deletionDb();
  if (db) await db.collection("briefs").doc(id).delete();
  const briefs = await readJsonStore<StoredBrief[]>(STORE_FILE, []);
  if (briefs.some((brief) => brief.id === id)) {
    await writeJsonStoreStrict(STORE_FILE, briefs.filter((brief) => brief.id !== id));
  }
  return { firestoreConfigured: Boolean(db) };
}

export async function wipeStoredBriefs(): Promise<{ deletedFirestore: number; deletedLocal: number; firestoreConfigured: boolean }> {
  const db = deletionDb();
  const deletedFirestore = db ? await deleteAllFirestoreBriefs(db) : 0;
  const briefs = await readJsonStore<StoredBrief[]>(STORE_FILE, []);
  if (briefs.length) await writeJsonStoreStrict(STORE_FILE, []);
  return { deletedFirestore, deletedLocal: briefs.length, firestoreConfigured: Boolean(db) };
}
