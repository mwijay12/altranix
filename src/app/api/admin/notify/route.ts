import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/server/admin-auth";
import { sendAdminPushNotification } from "@/lib/server/firebase-admin";

const noStore = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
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
    const body = (await request.json()) as { title?: unknown; body?: unknown; data?: unknown };
    const title = (typeof body?.title === "string" ? body.title.trim() : "").slice(0, 120) || "Altraware Studio Alert";
    const messageBody = (typeof body?.body === "string" ? body.body.trim() : "").slice(0, 500) || "New update from Altraware Admin.";
    let safeData: Record<string, string> | undefined;
    if (body?.data && typeof body.data === "object" && !Array.isArray(body.data)) {
      safeData = {};
      for (const [k, v] of Object.entries(body.data).slice(0, 10)) {
        if (typeof v === "string" && k.length <= 64) {
          safeData[k] = v.slice(0, 256);
        }
      }
    }
    const result = await sendAdminPushNotification({
      title,
      body: messageBody,
      data: safeData,
    });
    return NextResponse.json(result, { status: result.ok ? 200 : 500, headers: noStore });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to send notification." },
      { status: 500, headers: noStore }
    );
  }
}
