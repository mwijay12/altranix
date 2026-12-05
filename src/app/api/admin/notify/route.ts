import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/server/admin-auth";
import { sendAdminPushNotification } from "@/lib/server/firebase-admin";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { title?: string; body?: string; data?: Record<string, string> };
    const title = body.title?.trim() || "Altraware Studio Alert";
    const messageBody = body.body?.trim() || "New update from Altraware Admin.";
    const result = await sendAdminPushNotification({
      title,
      body: messageBody,
      data: body.data,
    });
    return NextResponse.json(result, { status: result.ok ? 200 : 500 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to send notification." },
      { status: 500 }
    );
  }
}
