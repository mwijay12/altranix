"use client";
import { adminFetch } from "../../lib/admin-fetch.ts";

import { useCallback, useEffect, useRef, useState, type SetStateAction } from "react";
import { isWorkspace, type Workspace } from "./admin-data.ts";

export const LEGACY_WORKSPACE = "altraware-admin-workspace-v1";
export const RECOVERY_WORKSPACE = "altraware-admin-workspace-unsaved-v1";
const emptyWorkspace = (): Workspace => ({ studio: "Altraware Technology", theme: "light", clients: [], projects: [], quotes: [], tasks: [] });
type SyncStatus = "loading" | "saved" | "saving" | "unsaved" | "error" | "conflict";
type Attempt = { json: string; revision: number; mutationId: string };

/** One writer at a time, versioned on the server; failed edits stay recoverable locally. */
export function useCloudWorkspace() {
  const [workspace, setWorkspaceState] = useState<Workspace>(emptyWorkspace);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("loading");
  const [syncError, setSyncError] = useState("");
  const [legacy, setLegacy] = useState<Workspace | null>(null);
  const [recoveries, setRecoveries] = useState<{ key: string; workspace: Workspace }[]>([]);
  const [retryCount, setRetryCount] = useState(0);
  const [loadCount, setLoadCount] = useState(0);
  const [drainCount, setDrainCount] = useState(0);
  const latest = useRef<Workspace>(workspace);
  const synced = useRef("");
  const version = useRef(0);
  const attempt = useRef<Attempt | null>(null);
  const inFlight = useRef(false);
  const blocked = useRef(false);
  // Never share the write slot with another tab or an earlier visit. Older slots
  // remain available for explicit recovery and are never cleared by this tab.
  const recoveryKey = useRef<string | null>(null);
  const getRecoveryKey = () => recoveryKey.current ??= `${RECOVERY_WORKSPACE}:${globalThis.crypto.randomUUID()}`;
  const setWorkspace = (value: SetStateAction<Workspace>) => {
    const next = typeof value === "function" ? value(latest.current) : value;
    latest.current = next;
    setWorkspaceState(next);
    if (ready && JSON.stringify(next) !== synced.current) {
      try { localStorage.setItem(getRecoveryKey(), JSON.stringify(next)); }
      catch { setSyncError("Browser recovery storage is unavailable. Keep this page open until saved."); }
      if (!blocked.current) setSyncStatus("unsaved");
    } else if (ready && !attempt.current && !inFlight.current && !blocked.current) {
      try { if (recoveryKey.current) localStorage.removeItem(recoveryKey.current); } catch { /* Nothing was written to cloud. */ }
      setSyncStatus("saved");
      setSyncError("");
    }
  };

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await adminFetch("/api/admin/workspace", { cache: "no-store" });
        if (!response.ok) throw new Error(response.status === 401 ? "Your session has expired. Sign in again." : "Cloud workspace is unavailable. No changes were made.");
        const result: unknown = await response.json();
        if (!result || typeof result !== "object" || !("revision" in result) || !Number.isSafeInteger(result.revision) || (result.revision as number) < 0 || !("workspace" in result) || (result.workspace !== null && !isWorkspace(result.workspace))) throw new Error("Cloud workspace returned invalid data.");
        if (!active) return;
        const data = result.workspace ?? emptyWorkspace();
        const json = JSON.stringify(data);
        synced.current = json; version.current = result.revision as number; latest.current = data; attempt.current = null; blocked.current = false;
        setWorkspaceState(data); setLoadError(""); setSyncError(""); setSyncStatus("saved");
        setLegacy(null); setRecoveries([]);
        try {
          const raw = localStorage.getItem(LEGACY_WORKSPACE);
          if (raw) { const parsed: unknown = JSON.parse(raw); if (isWorkspace(parsed) && JSON.stringify(parsed) !== json) setLegacy(parsed); }
        } catch { /* Preserve unreadable old data. */ }
        try {
          const copies: { key: string; workspace: Workspace }[] = [];
          for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (!key || (key !== RECOVERY_WORKSPACE && !key.startsWith(`${RECOVERY_WORKSPACE}:`))) continue;
            try {
              const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
              if (isWorkspace(parsed) && JSON.stringify(parsed) !== json) copies.push({ key, workspace: parsed });
            } catch { /* Preserve unreadable recovery data. */ }
          }
          setRecoveries(copies);
        } catch { /* Browser storage is unavailable; cloud remains authoritative. */ }
        setReady(true);
      } catch (error) {
        if (active) { setLoadError(error instanceof Error ? error.message : "Unable to load workspace."); setReady(false); }
      }
    }
    void load();
    return () => { active = false; };
  }, [loadCount]);

  const flush = useCallback(async () => {
    if (!ready || inFlight.current || blocked.current) return;
    const currentJson = JSON.stringify(latest.current);
    if (!attempt.current && currentJson === synced.current) return;
    const next = attempt.current ?? { json: currentJson, revision: version.current, mutationId: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}` };
    attempt.current = next;
    inFlight.current = true;
    setSyncStatus("saving"); setSyncError("");
    try {
      const response = await adminFetch("/api/admin/workspace", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspace: JSON.parse(next.json), revision: next.revision, mutationId: next.mutationId }),
        signal: AbortSignal.timeout(20000),
      });
      // Validation/authentication errors happen before the server writes. Other
      // failures may have committed, so retain the same mutation ID for retry.
      if ([400, 401, 403, 413, 415, 422].includes(response.status)) attempt.current = null;
      const data = await response.json() as { ok?: boolean; revision?: number; error?: string };
      if (response.status === 409) { blocked.current = true; setSyncStatus("conflict"); setSyncError(data.error || "Workspace changed elsewhere. Export your changes before reloading."); return; }
      if (!response.ok || !data.ok || !Number.isSafeInteger(data.revision)) throw new Error(data.error || "Could not save to the cloud.");
      version.current = data.revision!; synced.current = next.json; attempt.current = null;
      if (JSON.stringify(latest.current) === next.json) {
        try { if (recoveryKey.current) localStorage.removeItem(recoveryKey.current); } catch { /* Cloud copy is authoritative. */ }
        setSyncStatus("saved");
      } else {
        setSyncStatus("unsaved"); setDrainCount(count => count + 1);
      }
    } catch (error) {
      setSyncStatus("error"); setSyncError(error instanceof Error ? error.message : "Could not save to the cloud.");
    } finally { inFlight.current = false; }
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    const json = JSON.stringify(workspace);
    if (json === synced.current && !attempt.current) return;
    if (blocked.current) return;
    setSyncStatus("unsaved");
    const timer = window.setTimeout(() => { void flush(); }, 500);
    return () => window.clearTimeout(timer);
  }, [workspace, ready, retryCount, drainCount, flush]);

  const retrySave = () => { if (!blocked.current) setRetryCount(count => count + 1); };
  const reload = () => { if (window.confirm("Reload the cloud workspace? Export unsaved changes first; the browser recovery copy will be kept.")) { recoveryKey.current = null; setReady(false); setLoadCount(count => count + 1); } };
  const importCopy = (value: Workspace, type: "legacy" | "recovery") => {
    if (!window.confirm("Replace the current cloud workspace with this browser copy? Export the current workspace first if needed. This will sync the replacement to the cloud.")) return;
    setWorkspace(value);
    if (type === "legacy") setLegacy(null);
  };
  return { workspace, setWorkspace, ready, loadError, syncStatus, syncError, retryLoad: () => setLoadCount(count => count + 1), retrySave, reload, legacy, recoveries, importCopy };
}
