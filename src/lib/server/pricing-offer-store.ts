import { getFirestoreDb } from "./firebase-admin";
import { readJsonStore, writeJsonStore } from "./json-store";

export type PricingOffer = {
  active: boolean;
  badge: string;
  title: string;
  packageId: string;
  originalPriceTzs: number;
  offerPriceTzs: number;
  validUntil: string;
  note: string;
  updatedAt: string;
  updatedBy?: string;
};

const STORE_FILE = "pricing-offer.json";
const DOC_COLLECTION = "site_config";
const DOC_ID = "pricing_offer";

const DEFAULT_OFFER: PricingOffer = {
  active: false,
  badge: "HOLIDAY OFFER",
  title: "December Holiday Special",
  packageId: "landing-page",
  originalPriceTzs: 300_000,
  offerPriceTzs: 240_000,
  validUntil: "2026-12-31",
  note: "Book before Dec 31 to lock in the holiday rate.",
  updatedAt: "",
};

function sanitizeText(value: unknown, maxLen: number, fallback = ""): string {
  if (typeof value !== "string") return fallback;
  return value.replace(/[\r\n\t]+/g, " ").trim().slice(0, maxLen);
}

export function validatePricingOfferInput(
  raw: unknown,
  updatedBy?: string
): { ok: true; offer: PricingOffer } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Invalid offer payload." };
  }
  const input = raw as Record<string, unknown>;
  const active = Boolean(input.active);
  const badge = sanitizeText(input.badge, 40, DEFAULT_OFFER.badge) || DEFAULT_OFFER.badge;
  const title = sanitizeText(input.title, 100, DEFAULT_OFFER.title) || DEFAULT_OFFER.title;
  const packageId = sanitizeText(input.packageId, 64, DEFAULT_OFFER.packageId) || DEFAULT_OFFER.packageId;
  const note = sanitizeText(input.note, 240, "");
  const validUntil = sanitizeText(input.validUntil, 20, "");

  if (validUntil && !/^\d{4}-\d{2}-\d{2}$/.test(validUntil)) {
    return { ok: false, error: "validUntil must be YYYY-MM-DD." };
  }

  const originalPriceTzs = Number(input.originalPriceTzs);
  const offerPriceTzs = Number(input.offerPriceTzs);
  if (
    !Number.isFinite(originalPriceTzs) ||
    !Number.isFinite(offerPriceTzs) ||
    originalPriceTzs <= 0 ||
    offerPriceTzs <= 0 ||
    originalPriceTzs > 100_000_000 ||
    offerPriceTzs > originalPriceTzs
  ) {
    return { ok: false, error: "Offer price must be positive and not exceed the original price." };
  }

  return {
    ok: true,
    offer: {
      active,
      badge,
      title,
      packageId,
      originalPriceTzs: Math.round(originalPriceTzs),
      offerPriceTzs: Math.round(offerPriceTzs),
      validUntil,
      note,
      updatedAt: new Date().toISOString(),
      ...(updatedBy ? { updatedBy } : {}),
    },
  };
}

export async function getStoredPricingOffer(): Promise<PricingOffer> {
  const db = getFirestoreDb();
  if (db) {
    try {
      const doc = await db.collection(DOC_COLLECTION).doc(DOC_ID).get();
      if (doc.exists) {
        return { ...DEFAULT_OFFER, ...(doc.data() as Partial<PricingOffer>) };
      }
    } catch {
      // Fall back to local store
    }
  }
  return readJsonStore<PricingOffer>(STORE_FILE, DEFAULT_OFFER);
}

export async function getPublicPricingOffer(): Promise<PricingOffer | { active: false }> {
  const offer = await getStoredPricingOffer();
  if (!offer.active) return { active: false };
  if (offer.validUntil) {
    const todayUtc = new Date().toISOString().slice(0, 10);
    if (offer.validUntil < todayUtc) {
      return { active: false };
    }
  }
  return {
    active: true,
    badge: offer.badge,
    title: offer.title,
    packageId: offer.packageId,
    originalPriceTzs: offer.originalPriceTzs,
    offerPriceTzs: offer.offerPriceTzs,
    validUntil: offer.validUntil,
    note: offer.note,
    updatedAt: offer.updatedAt,
  };
}

export async function savePricingOffer(offer: PricingOffer): Promise<PricingOffer> {
  await writeJsonStore(STORE_FILE, offer);
  const db = getFirestoreDb();
  if (db) {
    await db.collection(DOC_COLLECTION).doc(DOC_ID).set(offer, { merge: true });
  }
  return offer;
}
