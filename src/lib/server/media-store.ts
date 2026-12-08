import crypto from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import { MEDIA_INVENTORY, type MediaPlacement } from "@/data/media-inventory";
import { getFirestoreDb } from "./firebase-admin";
import { readJsonStore, writeJsonStoreStrict } from "./json-store";

export type MediaOverride = {
  url: string;
  publicId?: string;
  width?: number;
  height?: number;
  format?: string;
  updatedAt: string;
};

export type MediaInventoryItem = MediaPlacement & {
  defaultSrc: string;
  overridden: boolean;
  publicId?: string;
  updatedAt?: string;
};

export type CloudinaryAsset = {
  publicId: string;
  url: string;
  width: number;
  height: number;
  format: string;
  createdAt: string;
};

const STORE_FILE = "media-overrides.json";

function configureCloudinary() {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary environment variables are not configured.");
  }
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
  return { cloudName, preset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET?.trim() || "altraware" };
}

function mediaDatabase() {
  const db = getFirestoreDb();
  if (!db && (process.env.NODE_ENV === "production" || process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim())) {
    throw new Error("Media storage is unavailable. Configure Firebase Admin credentials.");
  }
  return db;
}

export async function getMediaOverrides(): Promise<Record<string, MediaOverride>> {
  const db = mediaDatabase();
  if (!db) return readJsonStore<Record<string, MediaOverride>>(STORE_FILE, {});
  const snap = await db.collection("site_media").get();
  const overrides: Record<string, MediaOverride> = {};
  for (const doc of snap.docs) {
    const data = doc.data() as Partial<MediaOverride>;
    if (typeof data.url === "string" && data.url) {
      overrides[doc.id] = {
        url: data.url, publicId: data.publicId, width: data.width,
        height: data.height, format: data.format,
        updatedAt: data.updatedAt || new Date().toISOString(),
      };
    }
  }
  return overrides;
}

export async function getMergedMediaInventory(): Promise<MediaInventoryItem[]> {
  const overrides = await getMediaOverrides();
  return MEDIA_INVENTORY.map((item) => {
    const override = overrides[item.id];
    return {
      ...item,
      defaultSrc: item.src,
      src: override?.url || item.src,
      overridden: Boolean(override?.url),
      publicId: override?.publicId,
      updatedAt: override?.updatedAt,
    };
  });
}

export async function setMediaOverride(placementId: string, override: MediaOverride): Promise<void> {
  const db = mediaDatabase();
  if (db) {
    // Firestore rejects undefined optional fields; replace the entire placement atomically.
    await db.collection("site_media").doc(placementId).set(JSON.parse(JSON.stringify(override)));
    return;
  }
  const overrides = await getMediaOverrides();
  overrides[placementId] = override;
  await writeJsonStoreStrict(STORE_FILE, overrides);
}

export async function clearMediaOverride(placementId: string): Promise<void> {
  const db = mediaDatabase();
  if (db) {
    await db.collection("site_media").doc(placementId).delete();
    return;
  }
  const overrides = await getMediaOverrides();
  delete overrides[placementId];
  await writeJsonStoreStrict(STORE_FILE, overrides);
}

export async function uploadImageToCloudinary(
  source: Buffer | string,
  options: { placementId?: string; folder?: string } = {}
): Promise<MediaOverride> {
  configureCloudinary();
  const folder = options.folder?.trim() || "altraware/site-media";
  const publicId = options.placementId ? `${options.placementId}-${Date.now()}` : undefined;

  const result = await new Promise<{
    secure_url: string;
    public_id: string;
    width?: number;
    height?: number;
    format?: string;
  }>((resolve, reject) => {
    const uploadOptions = {
      folder,
      public_id: publicId,
      overwrite: true,
      resource_type: "image" as const,
      transformation: [{ quality: "auto", fetch_format: "auto" }],
    };

    if (typeof source === "string") {
      cloudinary.uploader.upload(source, uploadOptions, (error, res) => {
        if (error || !res) return reject(error || new Error("Cloudinary upload failed"));
        resolve(res);
      });
    } else {
      const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, res) => {
        if (error || !res) return reject(error || new Error("Cloudinary upload failed"));
        resolve(res);
      });
      stream.end(source);
    }
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
    format: result.format,
    updatedAt: new Date().toISOString(),
  };
}

export async function listCloudinaryAssets(maxResults = 36): Promise<CloudinaryAsset[]> {
  configureCloudinary();
  const res = await cloudinary.api.resources({
    type: "upload",
    resource_type: "image",
    max_results: maxResults,
    direction: "desc",
  });
  const resources = (res?.resources ?? []) as Array<{
    public_id: string;
    secure_url: string;
    width: number;
    height: number;
    format: string;
    created_at: string;
  }>;
  return resources.map((r) => ({
    publicId: r.public_id,
    url: r.secure_url,
    width: r.width,
    height: r.height,
    format: r.format,
    createdAt: r.created_at,
  }));
}

export async function pingCloudinary(): Promise<{ ok: boolean; cloudName: string; message: string }> {
  try {
    const { cloudName } = configureCloudinary();
    await cloudinary.api.ping();
    return { ok: true, cloudName, message: "Connected" };
  } catch (err) {
    return {
      ok: false,
      cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() || "",
      message: err instanceof Error ? err.message : "Cloudinary ping failed",
    };
  }
}

/** Sign a direct browser upload without exposing the Cloudinary secret. */
export function createDirectUploadSignature(placementId: string) {
  const { cloudName } = configureCloudinary();
  const apiKey = process.env.CLOUDINARY_API_KEY!.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET!.trim();
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "altraware/site-media";
  const publicId = `${placementId}-${crypto.randomUUID()}`;
  const signature = cloudinary.utils.api_sign_request({ timestamp, folder, public_id: publicId }, apiSecret);
  return { cloudName, apiKey, timestamp, folder, publicId, signature };
}

/** Verify a browser upload/library selection against our own Cloudinary account. */
export async function getCloudinaryAsset(publicId: string): Promise<MediaOverride> {
  configureCloudinary();
  const result = await cloudinary.api.resource(publicId, { resource_type: "image", type: "upload" });
  if (typeof result.secure_url !== "string" || !result.secure_url.startsWith("https://")) {
    throw new Error("Cloudinary asset has no secure URL.");
  }
  return {
    url: result.secure_url, publicId: result.public_id,
    width: result.width, height: result.height, format: result.format,
    updatedAt: new Date().toISOString(),
  };
}
