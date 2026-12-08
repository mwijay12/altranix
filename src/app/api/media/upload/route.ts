import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/server/admin-auth";
import { MEDIA_INVENTORY } from "@/data/media-inventory";
import {
  getMergedMediaInventory,
  setMediaOverride,
  uploadImageToCloudinary,
} from "@/lib/server/media-store";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    let placementId = "";
    let source: Buffer | string = "";

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      placementId = String(form.get("placementId") || "").trim();
      const file = form.get("file");
      const remoteUrl = String(form.get("imageUrl") || "").trim();

      if (file instanceof File && file.size > 0) {
        if (file.size > 12 * 1024 * 1024) {
          return NextResponse.json({ ok: false, error: "Image must be 12 MB or smaller." }, { status: 400 });
        }
        const arrayBuffer = await file.arrayBuffer();
        source = Buffer.from(arrayBuffer);
      } else if (remoteUrl) {
        source = remoteUrl;
      }
    } else {
      const body = (await request.json()) as { placementId?: string; imageUrl?: string };
      placementId = body.placementId?.trim() || "";
      source = body.imageUrl?.trim() || "";
    }

    if (!placementId || !MEDIA_INVENTORY.some((m) => m.id === placementId && m.editable !== false)) {
      return NextResponse.json({ ok: false, error: "Valid placementId is required." }, { status: 400 });
    }
    if (!source) {
      return NextResponse.json({ ok: false, error: "Provide an image file or imageUrl." }, { status: 400 });
    }

    if (typeof source === "string") {
      try { if (new URL(source).protocol !== "https:") throw new Error("HTTPS required"); }
      catch { return NextResponse.json({ ok: false, error: "Provide a valid HTTPS image URL." }, { status: 400 }); }
    }
    // Refuse the upload before creating an orphan asset if durable storage is unavailable.
    await getMergedMediaInventory();
    const uploaded = await uploadImageToCloudinary(source, { placementId });
    await setMediaOverride(placementId, uploaded);
    const items = await getMergedMediaInventory();

    return NextResponse.json({
      ok: true,
      uploaded,
      item: items.find((i) => i.id === placementId),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Cloudinary upload failed." },
      { status: 500 }
    );
  }
}
