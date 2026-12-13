import { NextResponse } from "next/server";
import { sendProjectBriefEmails } from "@/lib/server/mailer";
import { saveStoredBrief, updateBriefDeliveryStatus } from "@/lib/server/briefs-store";
import { sendAdminPushNotification } from "@/lib/server/firebase-admin";
import { normalizeContactPhone } from "@/lib/phone";

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (rateBuckets.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  return false;
}

function clamp(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  try {
    const forwarded = request.headers.get("x-forwarded-for") || "";
    const ip = forwarded.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { ok: false, error: "Too many submissions. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const body = (await request.json()) as {
      name?: string;
      phone?: string;
      email?: string;
      company?: string;
      projectType?: string;
      budget?: string;
      timeline?: string;
      notes?: string;
      consent?: boolean;
      website?: string;
    };

    // Silent honeypot for automated bots
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true, id: "accepted", clientEmailSent: false, adminEmailSent: false, pushSent: false });
    }

    const name = clamp(body.name, 120);
    const phone = normalizeContactPhone(body.phone);
    const email = clamp(body.email, 160).toLowerCase();
    const company = clamp(body.company, 120);
    const projectType = clamp(body.projectType, 80) || "Business Website";
    const budget = clamp(body.budget, 80);
    const timeline = clamp(body.timeline, 80);
    const notes = clamp(body.notes, 2000);

    if (name.length < 2) {
      return NextResponse.json({ ok: false, error: "Please provide your name." }, { status: 400 });
    }
    if (!phone) {
      return NextResponse.json({ ok: false, error: "Please provide a valid phone number with country code if outside Tanzania." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ ok: false, error: "Please provide a valid email address." }, { status: 400 });
    }
    if (!body.consent) {
      return NextResponse.json({ ok: false, error: "Consent is required before sending." }, { status: 400 });
    }

    // 1. Save brief FIRST so SMTP/push errors never lose a client submission
    const saved = await saveStoredBrief({
      name,
      phone,
      email,
      company,
      projectType,
      budget,
      timeline,
      notes,
      clientEmailSent: false,
      adminEmailSent: false,
    });

    // 2. Send confirmation + admin notification emails (non-fatal if SMTP is misconfigured)
    let clientEmailSent = false;
    let adminEmailSent = false;
    const warnings: string[] = [];

    try {
      const emailResult = await sendProjectBriefEmails({
        name,
        phone,
        email,
        company,
        projectType,
        budget,
        timeline,
        notes,
      });
      clientEmailSent = emailResult.clientSent;
      adminEmailSent = emailResult.adminSent;
      warnings.push(...emailResult.errors);
    } catch (err) {
      warnings.push(err instanceof Error ? err.message : "Email delivery unavailable.");
    }

    if (clientEmailSent || adminEmailSent) {
      try { await updateBriefDeliveryStatus(saved.id, { clientEmailSent, adminEmailSent }); }
      catch { warnings.push("Brief saved but email delivery status could not be recorded."); }
    }

    // 3. Notifications are best-effort after the durable save: never ask the
    // user to resubmit a brief that was already recorded.
    let pushSent = false;
    try {
      const pushResult = await sendAdminPushNotification({
        title: "New project brief",
        body: "A new project brief is available in the admin workspace.",
        data: { type: "new_brief", briefId: saved.id },
      });
      pushSent = pushResult.ok;
      if (!pushResult.ok) warnings.push("Admin push notification unavailable.");
    } catch {
      warnings.push("Admin push notification unavailable.");
    }

    return NextResponse.json({
      ok: true,
      id: saved.id,
      clientEmailSent,
      adminEmailSent,
      pushSent,
      warnings,
    });
  } catch (err) {
    console.error("Contact submission failed:", err instanceof Error ? err.message : "unknown error");
    return NextResponse.json({ ok: false, error: "We could not save your brief. Please try again or contact us directly." }, { status: 503 });
  }
}
