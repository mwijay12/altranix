import { NextResponse } from "next/server";
import { sendProjectBriefEmails } from "@/lib/server/mailer";
import { saveStoredBrief } from "@/lib/server/briefs-store";
import { sendAdminPushNotification } from "@/lib/server/firebase-admin";

export async function POST(request: Request) {
  try {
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
    };

    const name = body.name?.trim() || "";
    const phone = body.phone?.trim() || "";
    const email = body.email?.trim() || "";
    const company = body.company?.trim() || "";
    const projectType = body.projectType?.trim() || "Business Website";
    const budget = body.budget?.trim() || "";
    const timeline = body.timeline?.trim() || "";
    const notes = body.notes?.trim() || "";

    if (name.length < 2) {
      return NextResponse.json({ ok: false, error: "Please provide your name." }, { status: 400 });
    }
    if (phone.replace(/\D/g, "").length < 6) {
      return NextResponse.json({ ok: false, error: "Please provide a valid phone number." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ ok: false, error: "Please provide a valid email address." }, { status: 400 });
    }
    if (!body.consent) {
      return NextResponse.json({ ok: false, error: "Consent is required before sending." }, { status: 400 });
    }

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

    const saved = await saveStoredBrief({
      name,
      phone,
      email,
      company,
      projectType,
      budget,
      timeline,
      notes,
      clientEmailSent: emailResult.clientSent,
      adminEmailSent: emailResult.adminSent,
    });

    const pushResult = await sendAdminPushNotification({
      title: `New Brief: ${name}`,
      body: `${projectType}${budget ? ` · ${budget}` : ""} (${phone})`,
      data: {
        type: "new_brief",
        briefId: saved.id,
        name,
        projectType,
      },
    });

    return NextResponse.json({
      ok: true,
      id: saved.id,
      clientEmailSent: emailResult.clientSent,
      adminEmailSent: emailResult.adminSent,
      pushSent: pushResult.ok,
      warnings: emailResult.errors,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to submit project brief." },
      { status: 500 }
    );
  }
}
