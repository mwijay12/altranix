import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/server/admin-auth";
import { deleteStoredBrief, listStoredBriefs, wipeStoredBriefs } from "@/lib/server/briefs-store";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401 });
  }
  const briefs = await listStoredBriefs();
  return NextResponse.json({ ok: true, briefs });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  if (searchParams.get("all") === "1") {
    const deleted = await wipeStoredBriefs();
    return NextResponse.json({ ok: true, deleted });
  }
  const id = (searchParams.get("id") || "").trim();
  if (!id) {
    return NextResponse.json({ ok: false, error: "Provide id or all=1." }, { status: 400 });
  }
  await deleteStoredBrief(id);
  return NextResponse.json({ ok: true, id });
}
