import { NextResponse } from "next/server";
import {
  clearAdminSessionCookie,
  getAdminIdentity,
  setAdminSessionCookie,
  verifyMasterKey,
} from "@/lib/server/admin-auth";
import { verifyAdminFirebaseToken } from "@/lib/server/firebase-admin";

export async function GET() {
  const identity = await getAdminIdentity();
  return NextResponse.json({
    authenticated: identity.authenticated,
    via: identity.via,
    email: identity.email,
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { key?: string; idToken?: string };

    if (typeof body?.idToken === "string" && body.idToken.trim()) {
      const verified = await verifyAdminFirebaseToken(body.idToken.trim());
      if (!verified) {
        return NextResponse.json(
          {
            ok: false,
            error: "Access denied: this Google account is not in the Altraware admin allowlist.",
          },
          { status: 403 }
        );
      }
      await setAdminSessionCookie();
      return NextResponse.json({ ok: true, authenticated: true, email: verified.email });
    }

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
