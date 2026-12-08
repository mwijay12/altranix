"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Cloud, ImageIcon, KeyRound, Lock, RefreshCw, RotateCcw, Search, Upload } from "lucide-react";
import s from "./admin-media-inventory.module.css";
import { announceMediaChange } from "@/components/ManagedMedia";

type MediaItem = {
  id: string;
  label: string;
  section: string;
  src: string;
  defaultSrc: string;
  overridden: boolean;
  publicId?: string;
  updatedAt?: string;
  note?: string;
  editable?: boolean;
};

type CloudinaryAsset = {
  publicId: string;
  url: string;
  width: number;
  height: number;
  format: string;
  createdAt: string;
};

export function MediaInventory() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [library, setLibrary] = useState<CloudinaryAsset[]>([]);
  const [cloudName, setCloudName] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [section, setSection] = useState("All");
  const [query, setQuery] = useState("");
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [urlDrafts, setUrlDrafts] = useState<Record<string, string>>({});
  const [pickingFor, setPickingFor] = useState<string | null>(null);
  const [masterKey, setMasterKey] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputs = useRef<Record<string, HTMLInputElement | null>>({});

  const loadMedia = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const res = await fetch("/api/media?includeLibrary=1", { cache: "no-store" });
      const data = (await res.json()) as {
        ok?: boolean;
        authenticated?: boolean;
        cloudName?: string;
        items?: MediaItem[];
        library?: CloudinaryAsset[];
      };
      if (!res.ok || !data.ok) throw new Error("Media storage unavailable.");
      setAuthenticated(Boolean(data.authenticated));
      setCloudName(data.cloudName || "");
      setItems(data.items || []);
      setLibrary(data.library || []);
    } catch {
      setErrorMessage("Could not load media inventory.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/media?includeLibrary=1", { cache: "no-store" })
      .then((res) => { if (!res.ok) throw new Error("Media storage unavailable."); return res.json(); })
      .then((data: { authenticated?: boolean; cloudName?: string; items?: MediaItem[]; library?: CloudinaryAsset[] }) => {
        if (!active) return;
        setAuthenticated(Boolean(data.authenticated));
        setCloudName(data.cloudName || "");
        setItems(data.items || []);
        setLibrary(data.library || []);
      })
      .catch(() => {
        if (active) setErrorMessage("Could not load media inventory.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const sections = useMemo(() => ["All", ...new Set(items.map((item) => item.section))], [items]);
  const filtered = useMemo(
    () =>
      items.filter(
        (item) =>
          (section === "All" || item.section === section) &&
          `${item.label} ${item.section} ${item.src}`.toLowerCase().includes(query.toLowerCase().trim())
      ),
    [items, section, query]
  );

  async function handleUnlock(event: FormEvent) {
    event.preventDefault();
    if (!masterKey.trim()) return;
    setErrorMessage("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: masterKey.trim() }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setErrorMessage(data.error || "Invalid master key.");
      return;
    }
    setMasterKey("");
    window.dispatchEvent(new Event("altraware:admin-session"));
    setStatusMessage("Admin unlocked. You can now upload and replace site images via Cloudinary.");
    await loadMedia();
  }

  async function handleFileUpload(placementId: string, file: File) {
    setUploadingId(placementId);
    setErrorMessage("");
    setStatusMessage("");
    try {
      if (!file.type.startsWith("image/") || file.size > 12 * 1024 * 1024) {
        setErrorMessage("Choose an image no larger than 12 MB.");
        return;
      }
      const signRes = await fetch("/api/media/sign", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ placementId }) });
      const signed = await signRes.json() as { ok?: boolean; error?: string; cloudName: string; apiKey: string; timestamp: number; folder: string; publicId: string; signature: string };
      if (!signRes.ok || !signed.ok) { setErrorMessage(signed.error || "Could not prepare upload."); return; }
      const form = new FormData();
      form.append("file", file);
      form.append("api_key", signed.apiKey);
      form.append("timestamp", String(signed.timestamp));
      form.append("folder", signed.folder);
      form.append("public_id", signed.publicId);
      form.append("signature", signed.signature);
      const uploadedRes = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(signed.cloudName)}/image/upload`, { method: "POST", body: form });
      const uploaded = await uploadedRes.json() as { public_id?: string; error?: { message?: string } };
      if (!uploadedRes.ok || !uploaded.public_id) { setErrorMessage(uploaded.error?.message || "Cloudinary upload failed."); return; }
      const res = await fetch("/api/media", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ placementId, action: "set", publicId: uploaded.public_id }) });
      const data = (await res.json()) as { ok?: boolean; error?: string; item?: MediaItem };
      if (!res.ok || !data.ok) {
        setErrorMessage(`Image uploaded but not assigned. Select it from the Cloudinary library and retry. ${data.error || ""}`);
        return;
      }
      announceMediaChange();
      setStatusMessage(`Updated "${data.item?.label || placementId}" via Cloudinary.`);
      await loadMedia();
    } catch {
      setErrorMessage("Network error during Cloudinary upload.");
    } finally {
      setUploadingId(null);
    }
  }

  async function handleRemoteUrlUpload(placementId: string) {
    const imageUrl = (urlDrafts[placementId] || "").trim();
    if (!imageUrl) return;
    setUploadingId(placementId);
    setErrorMessage("");
    setStatusMessage("");
    try {
      const res = await fetch("/api/media/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ placementId, imageUrl }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; item?: MediaItem };
      if (!res.ok || !data.ok) {
        setErrorMessage(data.error || "Cloudinary import failed.");
        return;
      }
      announceMediaChange();
      setUrlDrafts((prev) => ({ ...prev, [placementId]: "" }));
      setStatusMessage(`Imported & assigned "${data.item?.label || placementId}" to Cloudinary.`);
      await loadMedia();
    } catch {
      setErrorMessage("Failed to import image URL.");
    } finally {
      setUploadingId(null);
    }
  }

  async function handleAssignExisting(placementId: string, asset: CloudinaryAsset) {
    setUploadingId(placementId);
    setErrorMessage("");
    try {
      const res = await fetch("/api/media", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ placementId, action: "set", url: asset.url, publicId: asset.publicId }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMessage(data.error || "Could not assign Cloudinary asset.");
        return;
      }
      announceMediaChange();
      setPickingFor(null);
      setStatusMessage("Updated placement from Cloudinary library.");
      await loadMedia();
    } catch {
      setErrorMessage("Network error assigning Cloudinary asset.");
    } finally {
      setUploadingId(null);
    }
  }

  async function handleReset(placementId: string) {
    setUploadingId(placementId);
    setErrorMessage("");
    try {
      const res = await fetch("/api/media", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ placementId, action: "reset" }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMessage(data.error || "Could not reset placement.");
        return;
      }
      announceMediaChange();
      setStatusMessage("Placement restored to default image.");
      await loadMedia();
    } catch {
      setErrorMessage("Network error resetting placement.");
    } finally {
      setUploadingId(null);
    }
  }

  return (
    <main className={s.page}>
      <header className={s.header}>
        <Link href="/admin/workspace">
          <ArrowLeft size={17} /> Back to workspace
        </Link>
        <span>ALTRAWARE · CLOUDINARY ({cloudName || "unconfigured"})</span>
      </header>

      <div className={s.inner}>
        <div className={s.heading}>
          <div>
            <p className={s.eyebrow}>WEBSITE MEDIA · CLOUDINARY MANAGER</p>
            <h1>
              See &amp; change the images
              <br />
              <em>behind your site.</em>
            </h1>
            <p>
              Inspect {items.length} known image placements. Upload supported replacements to Cloudinary, or pick from your{" "}
              <code>{cloudName || "cloudinary"}</code> library.
            </p>
          </div>
          <ImageIcon size={36} aria-hidden="true" />
        </div>

        {!authenticated ? (
          <form
            onSubmit={handleUnlock}
            className={s.notice}
            style={{ justifyContent: "space-between", flexWrap: "wrap", alignItems: "center" }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Lock size={19} aria-hidden="true" />
              <p>
                <strong>Admin lock active.</strong> Enter your <code>ADMIN_MASTER_KEY</code> to upload or replace site images via Cloudinary.
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input
                type="password"
                value={masterKey}
                onChange={(e) => setMasterKey(e.target.value)}
                placeholder="Master key"
                style={{
                  padding: "8px 12px",
                  borderRadius: 10,
                  border: "1px solid #d5c8bc",
                  background: "#fff",
                  fontSize: 13,
                }}
              />
              <button
                type="submit"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "9px 14px",
                  borderRadius: 10,
                  border: 0,
                  background: "#b83214",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                <KeyRound size={14} /> Unlock
              </button>
            </div>
          </form>
        ) : (
          <div
            className={s.notice}
            style={{ background: "#edf8f1", borderColor: "#9bd7b2", color: "#155734", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <CheckCircle2 size={19} aria-hidden="true" />
              <p>
                <strong>Cloudinary connected ({cloudName}).</strong> Upload a local file or paste any image URL to replace any placement.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadMedia()}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 12px",
                borderRadius: 9,
                border: "1px solid #9bd7b2",
                background: "#fff",
                color: "#155734",
                fontWeight: 600,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              <RefreshCw size={13} /> Refresh
            </button>
          </div>
        )}

        {statusMessage && (
          <p role="status" style={{ marginTop: 12, padding: "10px 14px", borderRadius: 10, background: "#e8f5ee", color: "#14532d", fontSize: 13, fontWeight: 600 }}>
            {statusMessage}
          </p>
        )}
        {errorMessage && (
          <p role="alert" style={{ marginTop: 12, padding: "10px 14px", borderRadius: 10, background: "#fee2e2", color: "#991b1b", fontSize: 13, fontWeight: 600 }}>
            {errorMessage}
          </p>
        )}

        <div className={s.toolbar}>
          <label>
            <Search size={18} aria-hidden="true" />
            <span className={s.srOnly}>Search media placements</span>
            <input
              type="search"
              placeholder="Search placements"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <span aria-live="polite">
            {loading ? "Loading..." : `${filtered.length} of ${items.length} placements`}
          </span>
        </div>

        <div className={s.filters} role="group" aria-label="Filter media by section">
          {sections.map((item) => (
            <button
              type="button"
              key={item}
              aria-pressed={section === item}
              onClick={() => setSection(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {authenticated && pickingFor && (
          <section
            style={{
              marginBottom: 24,
              padding: 16,
              borderRadius: 16,
              border: "1px solid #d9d0c5",
              background: "#fffefa",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <strong style={{ fontSize: 14 }}>
                Pick from Cloudinary library ({library.length} recent assets) for <code>{pickingFor}</code>
              </strong>
              <button
                type="button"
                onClick={() => setPickingFor(null)}
                style={{ border: "1px solid #ddd", background: "#fff", borderRadius: 8, padding: "5px 10px", fontSize: 12, cursor: "pointer" }}
              >
                Close
              </button>
            </div>
            {library.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13, color: "#666" }}>No uploaded assets found in Cloudinary yet.</p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 10 }}>
                {library.map((asset) => (
                  <button
                    key={asset.publicId}
                    type="button"
                    onClick={() => void handleAssignExisting(pickingFor, asset)}
                    style={{
                      padding: 6,
                      borderRadius: 10,
                      border: "1px solid #e2dcd4",
                      background: "#fff",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <img
                      src={asset.url}
                      alt={asset.publicId}
                      style={{ width: "100%", height: 74, objectFit: "cover", borderRadius: 6 }}
                    />
                    <span style={{ display: "block", fontSize: 10, marginTop: 4, color: "#555", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {asset.publicId}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        <div className={s.grid}>
          {filtered.map((item) => {
            const isBusy = uploadingId === item.id;
            return (
              <article key={item.id} className={s.card}>
                <div className={s.thumbnail} style={{ position: "relative" }}>
                  <img src={item.src} alt={item.label} loading="lazy" decoding="async" />
                  {item.overridden && (
                    <span
                      style={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                        background: "#15803d",
                        color: "#fff",
                        fontSize: 10,
                        fontWeight: 700,
                        padding: "3px 8px",
                        borderRadius: 99,
                      }}
                    >
                      Cloudinary Override
                    </span>
                  )}
                </div>
                <div className={s.cardBody}>
                  <p>{item.section}</p>
                  <h2>{item.label}</h2>
                  {item.note && <small>{item.note}</small>}
                  <code>{item.src}</code>

                  {item.editable === false && <small>Static placement: changing this requires a site deployment.</small>}
                  {authenticated && item.editable !== false && (
                    <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
                      <input
                        ref={(el) => {
                          fileInputs.current[item.id] = el;
                        }}
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void handleFileUpload(item.id, file);
                          e.target.value = "";
                        }}
                      />
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => fileInputs.current[item.id]?.click()}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            padding: "7px 10px",
                            borderRadius: 8,
                            border: 0,
                            background: "#c93a18",
                            color: "#fff",
                            fontSize: 11,
                            fontWeight: 700,
                            cursor: isBusy ? "wait" : "pointer",
                          }}
                        >
                          <Upload size={12} /> {isBusy ? "Uploading..." : "Upload new"}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setPickingFor(pickingFor === item.id ? null : item.id)}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            padding: "7px 10px",
                            borderRadius: 8,
                            border: "1px solid #ded7cf",
                            background: "#fff",
                            color: "#333",
                            fontSize: 11,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          <Cloud size={12} /> Library
                        </button>
                        {item.overridden && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleReset(item.id)}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              padding: "7px 9px",
                              borderRadius: 8,
                              border: "1px solid #ded7cf",
                              background: "#fff",
                              color: "#666",
                              fontSize: 11,
                              cursor: "pointer",
                            }}
                          >
                            <RotateCcw size={12} /> Reset
                          </button>
                        )}
                      </div>
                      <div style={{ display: "flex", gap: 4 }}>
                        <input
                          type="url"
                          placeholder="Or paste image URL..."
                          value={urlDrafts[item.id] || ""}
                          onChange={(e) => setUrlDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))}
                          style={{
                            flex: 1,
                            minWidth: 0,
                            padding: "5px 8px",
                            borderRadius: 7,
                            border: "1px solid #dfd8ce",
                            fontSize: 11,
                          }}
                        />
                        <button
                          type="button"
                          disabled={isBusy || !(urlDrafts[item.id] || "").trim()}
                          onClick={() => void handleRemoteUrlUpload(item.id)}
                          style={{
                            padding: "5px 9px",
                            borderRadius: 7,
                            border: "1px solid #dfd8ce",
                            background: "#f8f5f0",
                            fontSize: 11,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  )}

                  <a href={item.src} target="_blank" rel="noreferrer">
                    Open image ↗
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {!loading && !filtered.length && (
          <p className={s.empty}>No matching placements. Try a different search or filter.</p>
        )}
        <p className={s.footer}>
          Powered by Cloudinary ({cloudName || "not configured"}). Overrides are stored server-side and can be reset at any time.
        </p>
      </div>
    </main>
  );
}
