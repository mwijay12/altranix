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

export async function saveStoredBrief(entry: Omit<StoredBrief, "id" | "createdAt">): Promise<StoredBrief> {
  const id = `brief-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const item: StoredBrief = {
    ...entry,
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
