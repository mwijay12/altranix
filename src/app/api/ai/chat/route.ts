import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/server/admin-auth";
import { chatWithFallback, type AiMessage, type AiProviderId } from "@/lib/server/ai-router";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      messages?: AiMessage[];
      prompt?: string;
      preferredProvider?: AiProviderId;
    };

    const messages: AiMessage[] =
      Array.isArray(body.messages) && body.messages.length > 0
        ? body.messages
        : body.prompt?.trim()
          ? [{ role: "user", content: body.prompt.trim() }]
          : [];

    if (!messages.length) {
      return NextResponse.json({ ok: false, error: "messages or prompt is required." }, { status: 400 });
    }

    const reply = await chatWithFallback({
      messages,
      preferredProvider: body.preferredProvider,
    });

    return NextResponse.json({ ok: true, ...reply });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "AI request failed." },
      { status: 502 }
    );
  }
}
