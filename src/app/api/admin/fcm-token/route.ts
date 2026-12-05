import { NextResponse } from "next/server";
import { getAdminIdentity } from "@/lib/server/admin-auth";
import { subscribeTokenToAdminTopic } from "@/lib/server/firebase-admin";

export async function POST(request: Request) {
  const identity = await getAdminIdentity();
  if (!identity.authenticated) {
    return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { token?: string };
    const token = body.token?.trim() || "";
    if (!token) {
      return NextResponse.json({ ok: false, error: "FCM device token is required." }, { status: 400 });
    }
    const result = await subscribeTokenToAdminTopic(token, identity.email || "admin");
    return NextResponse.json(result, { status: result.ok ? 200 : 500 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to register FCM token." },
      { status: 500 }
    );
  }
}
