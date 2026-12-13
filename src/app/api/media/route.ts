import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/server/admin-auth";
import {
  clearMediaOverride,
  getMergedMediaInventory,
  getCloudinaryAsset,
  listCloudinaryAssets,
  setMediaOverride,
} from "@/lib/server/media-store";
import { MEDIA_INVENTORY } from "@/data/media-inventory";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeLibrary = searchParams.get("includeLibrary") === "1";
  if (includeLibrary && !(await isAdminAuthenticated())) return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  let items: Awaited<ReturnType<typeof getMergedMediaInventory>>;
  try { items = await getMergedMediaInventory(); }
  catch (error) {
    console.error("Media inventory unavailable:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ ok: false, error: "Media storage unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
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
  }, { headers: { "Cache-Control": "no-store, max-age=0" } });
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
    if (!placementId || !MEDIA_INVENTORY.some((m) => m.id === placementId && m.editable !== false)) {
      return NextResponse.json({ ok: false, error: "Unknown placementId." }, { status: 400 });
    }

    if (body.action === "reset") {
      await clearMediaOverride(placementId);
      const items = await getMergedMediaInventory();
      return NextResponse.json({ ok: true, item: items.find((i) => i.id === placementId) });
    }

    const publicId = body.publicId?.trim();
    if (!publicId || publicId.length > 512) {
      return NextResponse.json({ ok: false, error: "A Cloudinary asset ID is required." }, { status: 400 });
    }
    const asset = await getCloudinaryAsset(publicId);
    await setMediaOverride(placementId, asset);
    const items = await getMergedMediaInventory();
    return NextResponse.json({ ok: true, item: items.find((i) => i.id === placementId) });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to update media placement." },
      { status: 500 }
    );
  }
}
