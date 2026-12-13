import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/server/admin-auth";
import { deleteStoredBrief, listStoredBriefs, wipeStoredBriefs } from "@/lib/server/briefs-store";

const noStore = { "Cache-Control": "no-store" };

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401, headers: noStore });
  }
  const briefs = await listStoredBriefs();
  return NextResponse.json({ ok: true, briefs }, { headers: noStore });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401, headers: noStore });
  }
  const site = request.headers.get("sec-fetch-site");
  if (site === "cross-site" || site === "same-site") {
    return NextResponse.json({ ok: false, error: "Invalid request origin." }, { status: 403, headers: noStore });
  }
  const { searchParams } = new URL(request.url);
  const id = (searchParams.get("id") || "").trim();
  if (searchParams.get("all") !== "1" && (!id || id.includes("/"))) {
    return NextResponse.json({ ok: false, error: "Provide a valid id or all=1." }, { status: 400, headers: noStore });
  }
  try {
    if (searchParams.get("all") === "1") {
      const result = await wipeStoredBriefs();
      return NextResponse.json({ ok: true, ...result }, { headers: noStore });
    }
    const result = await deleteStoredBrief(id);
    return NextResponse.json({ ok: true, id, ...result }, { headers: noStore });
  } catch (error) {
    console.error("Brief deletion failed:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ ok: false, error: "Deletion was not completed. Some briefs may already have been deleted; refresh and retry." }, { status: 500, headers: noStore });
  }
}
