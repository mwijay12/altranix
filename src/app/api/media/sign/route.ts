import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/server/admin-auth";
import { MEDIA_INVENTORY } from "@/data/media-inventory";
import { createDirectUploadSignature, getMediaOverrides } from "@/lib/server/media-store";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401 });
  try {
    const body = await request.json() as { placementId?: string };
    const id = typeof body.placementId === "string" ? body.placementId.trim() : "";
    if (!MEDIA_INVENTORY.some(item => item.id === id && item.editable !== false)) {
      return NextResponse.json({ ok: false, error: "Valid editable placement required." }, { status: 400 });
    }
    await getMediaOverrides(); // Don't upload when the placement cannot be persisted.
    return NextResponse.json({ ok: true, ...createDirectUploadSignature(id) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not prepare Cloudinary upload:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ ok: false, error: "Unable to prepare upload. Check Cloudinary and Firebase settings." }, { status: 503 });
  }
}
