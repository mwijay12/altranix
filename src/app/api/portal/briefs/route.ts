import { NextResponse } from "next/server";
import { getFirebaseAuth } from "@/lib/server/firebase-admin";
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
    const email = (decoded.email || "").trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ ok: false, error: "Verified email is required." }, { status: 403 });
    }
    const mine = await listBriefsByEmail(email);
    return NextResponse.json({ ok: true, email, briefs: mine });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid or expired session." }, { status: 401 });
  }
}
