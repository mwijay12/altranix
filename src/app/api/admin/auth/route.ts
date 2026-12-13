import { NextResponse } from "next/server";
import {
  clearAdminSessionCookie,
  getAdminIdentity,
  setAdminSessionCookie,
} from "@/lib/server/admin-auth";
import { getFirebaseAuth, verifyAdminFirebaseToken } from "@/lib/server/firebase-admin";

export async function GET() {
  try {
    const identity = await getAdminIdentity();
    return NextResponse.json({
      authenticated: identity.authenticated,
      via: identity.via,
      uid: identity.uid,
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
  if (["cross-site", "same-site"].includes(request.headers.get("sec-fetch-site") || "") || !request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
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
      // Never leave a previous admin session active after a different login attempt.
      await clearAdminSessionCookie();
      if (!(await getFirebaseAuth())) {
        console.error(
          "Google sign-in unavailable: Firebase Admin Auth is not configured (check FIREBASE_SERVICE_ACCOUNT_JSON in the deployment environment).",
        );
        return NextResponse.json(
          {
            ok: false,
            error:
              "Google sign-in is not configured on the server. Ask the studio admin to check the server configuration.",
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
      await setAdminSessionCookie(verified.expiresAt, { via: "firebase", uid: verified.uid, email: verified.email });
      return NextResponse.json({ ok: true, authenticated: true, email: verified.email });
    }

    await clearAdminSessionCookie();
    return NextResponse.json({ ok: false, error: "Google sign-in required." }, { status: 401 });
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

export async function DELETE(request: Request) {
  if (["cross-site", "same-site"].includes(request.headers.get("sec-fetch-site") || "")) return NextResponse.json({ ok:false }, { status:403 });
  await clearAdminSessionCookie();
  return NextResponse.json({ ok: true, authenticated: false });
}
