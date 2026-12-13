import { NextResponse } from "next/server";
import { getAdminIdentity } from "@/lib/server/admin-auth";
import { subscribeTokenToAdminTopic } from "@/lib/server/firebase-admin";

const noStore = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const identity = await getAdminIdentity();
  if (!identity.authenticated) {
    return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401, headers: noStore });
  }
  const site = request.headers.get("sec-fetch-site");
  if (site === "cross-site" || site === "same-site") {
    return NextResponse.json({ ok: false, error: "Invalid request origin." }, { status: 403, headers: noStore });
  }
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ ok: false, error: "JSON required." }, { status: 415, headers: noStore });
  }

  try {
    const body = (await request.json()) as { token?: unknown };
    const token = typeof body?.token === "string" ? body.token.trim() : "";
    if (token.length < 10 || token.length > 4096 || /\s/.test(token)) {
      return NextResponse.json({ ok: false, error: "Valid FCM device token is required." }, { status: 400, headers: noStore });
    }
    const result = await subscribeTokenToAdminTopic(token, identity.email || "admin");
    return NextResponse.json(result, { status: result.ok ? 200 : 500, headers: noStore });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to register FCM token." },
      { status: 500, headers: noStore }
    );
  }
}
