import { getFirestoreDb } from "./firebase-admin";
import { readJsonStore, writeJsonStore } from "./json-store";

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

export async function deleteStoredBrief(id: string): Promise<void> {
  const briefs = await readJsonStore<StoredBrief[]>(STORE_FILE, []);
  await writeJsonStore(
    STORE_FILE,
    briefs.filter((b) => b.id !== id)
  );
  const db = getFirestoreDb();
  if (db) {
    await db.collection("briefs").doc(id).delete().catch(() => {});
  }
}

export async function wipeStoredBriefs(): Promise<number> {
  const briefs = await readJsonStore<StoredBrief[]>(STORE_FILE, []);
  let deleted = briefs.length;
  await writeJsonStore(STORE_FILE, []);
  const db = getFirestoreDb();
  if (db) {
    try {
      const snap = await db.collection("briefs").limit(200).get();
      deleted = Math.max(deleted, snap.size);
      await Promise.all(snap.docs.map((doc) => doc.ref.delete()));
    } catch {
      // Non-blocking
    }
  }
  return deleted;
}
