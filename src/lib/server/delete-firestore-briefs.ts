import type { Firestore } from "firebase-admin/firestore";

/** Commit bounded batches until the collection is empty. A failed batch rejects. */
export async function deleteAllFirestoreBriefs(db: Firestore): Promise<number> {
  let deleted = 0;
  for (;;) {
    const snapshot = await db.collection("briefs").limit(200).get();
    if (snapshot.empty) return deleted;
    const batch = db.batch();
    for (const doc of snapshot.docs) batch.delete(doc.ref);
    await batch.commit();
    deleted += snapshot.size;
  }
}
