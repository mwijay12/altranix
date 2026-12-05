import { NextResponse } from "next/server";
import {
  clearAdminSessionCookie,
  isAdminAuthenticated,
  setAdminSessionCookie,
  verifyMasterKey,
} from "@/lib/server/admin-auth";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { key?: string };
    const key = typeof body?.key === "string" ? body.key : "";
    if (!verifyMasterKey(key)) {
      return NextResponse.json({ ok: false, error: "Invalid master key." }, { status: 401 });
    }
    await setAdminSessionCookie();
    return NextResponse.json({ ok: true, authenticated: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request payload." }, { status: 400 });
  }
}

export async function DELETE() {
  await clearAdminSessionCookie();
  return NextResponse.json({ ok: true, authenticated: false });
}
