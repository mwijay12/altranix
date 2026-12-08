"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ImgHTMLAttributes, type ReactNode } from "react";
import { getFirebaseClientApp } from "@/lib/firebase-client";

type MediaMap = Record<string, string>;
const MediaContext = createContext<MediaMap>({});

/** Recheck live placements without caching; a same-browser edit also broadcasts immediately. */
export function ManagedMediaProvider({ children }: { children: ReactNode }) {
  const [media, setMedia] = useState<MediaMap>({});
  const realtimeRef = useRef(false);
  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/media", { cache: "no-store" });
      if (!response.ok) return;
      const data = await response.json() as { items?: Array<{ id: string; src: string; overridden: boolean }> };
      if (!Array.isArray(data.items)) return;
      if (realtimeRef.current) return;
      setMedia(Object.fromEntries(data.items.filter(item => item.overridden).map(item => [item.id, item.src])));
    } catch { /* Keep the last known-good image on network errors. */ }
  }, []);
  useEffect(() => {
    let disposed = false;
    let unsubscribe: (() => void) | undefined;
    let realtime = false;
    const initialRefresh = window.setTimeout(() => { void refresh(); }, 0);
    const app = getFirebaseClientApp();
    if (app) {
      void import("firebase/firestore").then(({ collection, getFirestore, onSnapshot }) => {
        if (disposed) return;
        unsubscribe = onSnapshot(collection(getFirestore(app), "site_media"), snapshot => {
          realtime = true;
          realtimeRef.current = true;
          setMedia(Object.fromEntries(snapshot.docs.flatMap(doc => {
            const url: unknown = doc.data().url;
            return typeof url === "string" && url ? [[doc.id, url]] : [];
          })));
        }, () => { realtime = false; realtimeRef.current = false; void refresh(); });
      }).catch(() => { realtime = false; });
    }
    const interval = window.setInterval(() => { if (!realtime && !document.hidden) void refresh(); }, 5000);
    const visibility = () => { if (!document.hidden && !realtime) void refresh(); };
    const storage = (event: StorageEvent) => { if (event.key === "altraware:media-updated") void refresh(); };
    window.addEventListener("altraware:media-updated", refresh);
    window.addEventListener("storage", storage);
    document.addEventListener("visibilitychange", visibility);
    return () => { disposed = true; realtimeRef.current = false; unsubscribe?.(); window.clearTimeout(initialRefresh); window.clearInterval(interval); window.removeEventListener("altraware:media-updated", refresh); window.removeEventListener("storage", storage); document.removeEventListener("visibilitychange", visibility); };
  }, [refresh]);
  return <MediaContext.Provider value={media}>{children}</MediaContext.Provider>;
}

export function useMediaMap(): MediaMap { return useContext(MediaContext); }

export function useMediaUrl(id: string, fallback: string): string {
  return useContext(MediaContext)[id] || fallback;
}

export function ManagedImage({ placementId, src, ...props }: Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & { placementId: string; src: string }) {
  const current = useMediaUrl(placementId, src);
  // Preserve the SSR fallback and update the actual image when live placements arrive.
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...props} src={current} />;
}

export function announceMediaChange() {
  window.dispatchEvent(new Event("altraware:media-updated"));
  try { window.localStorage.setItem("altraware:media-updated", String(Date.now())); } catch { /* Storage can be blocked. */ }
}
