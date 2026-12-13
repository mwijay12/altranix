import type { Firestore } from "firebase-admin/firestore";
import type { StoredBrief } from "./briefs-store";

/** Never acknowledge a submission before Firestore has confirmed its write. */
export async function persistFirestoreBrief(db: Firestore, item: StoredBrief): Promise<void> {
  await db.collection("briefs").doc(item.id).set(item);
}
