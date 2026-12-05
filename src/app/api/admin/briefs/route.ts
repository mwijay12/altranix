import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/server/admin-auth";
import { listStoredBriefs } from "@/lib/server/briefs-store";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401 });
  }
  const briefs = await listStoredBriefs();
  return NextResponse.json({ ok: true, briefs });
}
