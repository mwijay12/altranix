import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/server/admin-auth";
import {
  clearMediaOverride,
  getMergedMediaInventory,
  listCloudinaryAssets,
  setMediaOverride,
} from "@/lib/server/media-store";
import { MEDIA_INVENTORY } from "@/data/media-inventory";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeLibrary = searchParams.get("includeLibrary") === "1";
  const items = await getMergedMediaInventory();
  const authenticated = await isAdminAuthenticated();

  let library: Awaited<ReturnType<typeof listCloudinaryAssets>> = [];
  let libraryError: string | undefined;

  if (includeLibrary && authenticated) {
    try {
      library = await listCloudinaryAssets(36);
    } catch (err) {
      libraryError = err instanceof Error ? err.message : "Failed to load Cloudinary library";
    }
  }

  return NextResponse.json({
    ok: true,
    authenticated,
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "",
    items,
    library,
    libraryError,
  });
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      placementId?: string;
      action?: "set" | "reset";
      url?: string;
      publicId?: string;
    };

    const placementId = body.placementId?.trim();
    if (!placementId || !MEDIA_INVENTORY.some((m) => m.id === placementId)) {
      return NextResponse.json({ ok: false, error: "Unknown placementId." }, { status: 400 });
    }

    if (body.action === "reset") {
      await clearMediaOverride(placementId);
      const items = await getMergedMediaInventory();
      return NextResponse.json({ ok: true, item: items.find((i) => i.id === placementId) });
    }

    const url = body.url?.trim();
    if (!url || !/^https?:\/\//i.test(url)) {
      return NextResponse.json({ ok: false, error: "Valid HTTPS image URL is required." }, { status: 400 });
    }

    await setMediaOverride(placementId, {
      url,
      publicId: body.publicId?.trim(),
      updatedAt: new Date().toISOString(),
    });
    const items = await getMergedMediaInventory();
    return NextResponse.json({ ok: true, item: items.find((i) => i.id === placementId) });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to update media placement." },
      { status: 500 }
    );
  }
}
