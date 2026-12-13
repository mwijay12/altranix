import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/server/admin-auth";
import { getFirestoreDb } from "@/lib/server/firebase-admin";
import { readCloudWorkspace, writeCloudWorkspace, WorkspaceConflict } from "@/lib/server/workspace-store";
import { workspaceEncryptionKey } from "@/lib/server/workspace-crypto";
import { isWorkspace } from "@/components/ui/admin-data";

const MAX_BODY_BYTES = 650_000;
const headers = { "Cache-Control": "no-store" };

export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401, headers });
  const db = getFirestoreDb();
  const key = workspaceEncryptionKey();
  if (!db || !key) return NextResponse.json({ ok: false, error: "Cloud workspace storage is unavailable." }, { status: 503, headers });
  try {
    const result = await readCloudWorkspace(db, key);
    const workspace: unknown = result.workspaceJson === null ? null : JSON.parse(result.workspaceJson);
    if (workspace !== null && !isWorkspace(workspace)) throw new Error("Invalid saved workspace.");
    return NextResponse.json({ ok: true, workspace, revision: result.revision }, { headers });
  } catch {
    return NextResponse.json({ ok: false, error: "Could not load the cloud workspace. No changes were made." }, { status: 503, headers });
  }
}

async function boundedBody(request: Request) {
  if (!request.body) throw new Error("Missing body.");
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = "";
  while (true) {
    const chunk = await reader.read();
    if (chunk.done) break;
    bytes += chunk.value.byteLength;
    if (bytes > MAX_BODY_BYTES) { await reader.cancel(); throw new Error("Too large."); }
    text += decoder.decode(chunk.value, { stream: true });
  }
  return text + decoder.decode();
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401, headers });
  if (request.headers.get("sec-fetch-site") === "cross-site" || !request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400, headers });
  }
  let input: { workspace?: unknown; revision?: unknown; mutationId?: unknown };
  try { input = JSON.parse(await boundedBody(request)); } catch { return NextResponse.json({ ok: false, error: "Invalid or oversized workspace." }, { status: 400, headers }); }
  if (!input || !isWorkspace(input.workspace) || !Number.isSafeInteger(input.revision) || (input.revision as number) < 0 || typeof input.mutationId !== "string" || !/^[a-zA-Z0-9-]{16,80}$/.test(input.mutationId)) {
    return NextResponse.json({ ok: false, error: "Invalid workspace data." }, { status: 400, headers });
  }
  const db = getFirestoreDb();
  const key = workspaceEncryptionKey();
  if (!db || !key) return NextResponse.json({ ok: false, error: "Cloud workspace storage is unavailable. Changes are not saved to the cloud." }, { status: 503, headers });
  try {
    const revision = await writeCloudWorkspace(db, key, input.revision as number, JSON.stringify(input.workspace), input.mutationId);
    return NextResponse.json({ ok: true, revision }, { headers });
  } catch (error) {
    if (error instanceof WorkspaceConflict) return NextResponse.json({ ok: false, error: "This workspace changed on another device. Export your unsaved changes before reloading." }, { status: 409, headers });
    console.error("Cloud workspace save failed:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ ok: false, error: "Could not save to the cloud. Keep this page open and retry." }, { status: 503, headers });
  }
}
