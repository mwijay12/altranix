import type { Firestore } from "firebase-admin/firestore";
import { decryptWorkspace, encryptWorkspace, workspaceDigest } from "./workspace-crypto.ts";

export class WorkspaceConflict extends Error {
  constructor() { super("Workspace changed elsewhere."); }
}
export type WorkspaceRecord = { revision: number; workspaceJson: string | null };

export async function readCloudWorkspace(db: Firestore, key: Buffer): Promise<WorkspaceRecord> {
  const snapshot = await db.collection("admin_workspace").doc("studio").get();
  if (!snapshot.exists) return { revision: 0, workspaceJson: null };
  const data = snapshot.data();
  if (!data || !Number.isSafeInteger(data.revision) || data.revision < 1 || !data.encryptedWorkspace) throw new Error("Invalid workspace record.");
  return { revision: data.revision, workspaceJson: decryptWorkspace(data.encryptedWorkspace, key) };
}

/** Compare-and-swap prevents different tabs/devices silently overwriting each other. */
export async function writeCloudWorkspace(db: Firestore, key: Buffer, expectedRevision: number, workspaceJson: string, mutationId: string): Promise<number> {
  const ref = db.collection("admin_workspace").doc("studio");
  const digest = workspaceDigest(workspaceJson, key);
  const encryptedWorkspace = encryptWorkspace(workspaceJson, key);
  return db.runTransaction(async transaction => {
    const snapshot = await transaction.get(ref);
    const data = snapshot.data();
    if (snapshot.exists && (!data || !Number.isSafeInteger(data.revision) || data.revision < 1 || !data.encryptedWorkspace)) throw new Error("Invalid workspace record.");
    const current = snapshot.exists ? data!.revision as number : 0;
    // A request whose response was lost can be retried without a false conflict.
    if (snapshot.exists && data!.mutationId === mutationId && current === expectedRevision + 1 && data!.digest === digest) return current;
    if (current !== expectedRevision) throw new WorkspaceConflict();
    const revision = current + 1;
    transaction.set(ref, { revision, encryptedWorkspace, digest, mutationId, updatedAt: new Date().toISOString() });
    return revision;
  });
}
