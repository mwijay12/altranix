import { NextResponse } from "next/server";
import { getFirebaseAuth } from "@/lib/server/firebase-admin";
import { verifiedEmail } from "@/lib/server/token-policy";
import { listBriefsByEmail } from "@/lib/server/briefs-store";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization") || "";
  if (!authHeader.startsWith("Bearer ")) {
    return NextResponse.json({ ok: false, error: "Authentication required." }, { status: 401 });
  }
  const idToken = authHeader.slice(7).trim();
  const auth = await getFirebaseAuth();
  if (!auth) {
    return NextResponse.json({ ok: false, error: "Firebase Auth is not configured." }, { status: 500 });
  }

  try {
    const decoded = await auth.verifyIdToken(idToken);
    const email = verifiedEmail(decoded);
    if (!email) {
      return NextResponse.json({ ok: false, error: "Verified email is required." }, { status: 403 });
    }
    try {
      const mine = await listBriefsByEmail(email);
      return NextResponse.json({ ok: true, email, briefs: mine }, { headers: { "Cache-Control": "no-store" } });
    } catch {
      return NextResponse.json({ ok: false, error: "Briefs are temporarily unavailable." }, { status: 503 });
    }
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid or expired session." }, { status: 401 });
  }
}
