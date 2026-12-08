import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/server/admin-auth";
import { getAiProviders, maskKey, testAiProviderKeys, type AiProviderId } from "@/lib/server/ai-router";
import { listStoredBriefs } from "@/lib/server/briefs-store";
import { getFirestoreDb } from "@/lib/server/firebase-admin";
import { sendAdminTestEmail, verifySmtpConnection } from "@/lib/server/mailer";
import { getMediaOverrides, pingCloudinary } from "@/lib/server/media-store";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401 });
  }

  const [cloudinaryStatus, smtpStatus, briefs, overrides] = await Promise.all([
    pingCloudinary(),
    verifySmtpConnection(),
    listStoredBriefs(),
    getMediaOverrides().catch(() => ({})),
  ]);

  const providers = getAiProviders().map((p) => ({
    id: p.id,
    label: p.label,
    model: p.model,
    baseUrl: p.baseUrl,
    keyCount: p.keys.length,
    keysMasked: p.keys.map(maskKey),
  }));

  const firestoreConnected = Boolean(getFirestoreDb());

  return NextResponse.json({
    ok: true,
    firebase: {
      ok: firestoreConnected,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "altraware-tech",
    },
    cloudinary: cloudinaryStatus,
    smtp: smtpStatus,
    aiProviders: providers,
    briefCount: briefs.length,
    mediaOverrideCount: Object.keys(overrides).length,
  });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      action?: "test-email" | "test-ai";
      recipient?: string;
      provider?: AiProviderId;
    };

    if (body.action === "test-email") {
      const result = await sendAdminTestEmail(body.recipient);
      return NextResponse.json(result, { status: result.ok ? 200 : 500 });
    }

    if (body.action === "test-ai") {
      const results = await testAiProviderKeys(body.provider);
      const summary = {
        total: results.length,
        valid: results.filter((r) => r.status === "valid").length,
        rateLimited: results.filter((r) => r.status === "rate_limited").length,
        invalid: results.filter((r) => r.status === "invalid").length,
        errors: results.filter((r) => r.status === "error").length,
      };
      return NextResponse.json({ ok: true, summary, results });
    }

    return NextResponse.json({ ok: false, error: "Unknown action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Action failed." },
      { status: 500 }
    );
  }
}
