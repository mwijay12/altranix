import { NextResponse } from "next/server";
import {
  clearAdminSessionCookie,
  getAdminIdentity,
  setAdminSessionCookie,
  verifyMasterKey,
} from "@/lib/server/admin-auth";
import { getFirebaseAuth, verifyAdminFirebaseToken } from "@/lib/server/firebase-admin";

export async function GET() {
  try {
    const identity = await getAdminIdentity();
    return NextResponse.json({
      authenticated: identity.authenticated,
      via: identity.via,
      email: identity.email,
      expiresAt: identity.expiresAt,
    });
  } catch (err) {
    console.error(
      "Admin auth check failed:",
      err instanceof Error ? err.message : "unknown error",
    );
    return NextResponse.json(
      { authenticated: false, error: "Authentication check unavailable." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let body: { key?: string; idToken?: string };
  try {
    body = (await request.json()) as { key?: string; idToken?: string };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 },
    );
  }

  try {
    if (typeof body?.idToken === "string" && body.idToken.trim()) {
      if (!(await getFirebaseAuth())) {
        console.error(
          "Google sign-in unavailable: Firebase Admin Auth is not configured (check FIREBASE_SERVICE_ACCOUNT_JSON in the deployment environment).",
        );
        return NextResponse.json(
          {
            ok: false,
            error:
              "Google sign-in is not configured on the server. Use the master key, or ask the studio admin to check the server configuration.",
          },
          { status: 500 },
        );
      }
      const verified = await verifyAdminFirebaseToken(body.idToken.trim());
      if (!verified) {
        return NextResponse.json(
          {
            ok: false,
            error: "Access denied: use a verified, authorized account and sign in again if the session has expired.",
          },
          { status: 403 },
        );
      }
      await setAdminSessionCookie(verified.expiresAt);
      return NextResponse.json({ ok: true, authenticated: true, email: verified.email });
    }

    const key = typeof body?.key === "string" ? body.key : "";
    if (!verifyMasterKey(key)) {
      return NextResponse.json({ ok: false, error: "Invalid master key." }, { status: 401 });
    }
    await setAdminSessionCookie();
    return NextResponse.json({ ok: true, authenticated: true });
  } catch (err) {
    console.error(
      "Admin auth failed:",
      err instanceof Error ? err.message : "unknown error",
    );
    return NextResponse.json(
      { ok: false, error: "Authentication service unavailable. Please try again." },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  await clearAdminSessionCookie();
  return NextResponse.json({ ok: true, authenticated: false });
}
