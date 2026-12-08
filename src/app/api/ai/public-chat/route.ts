import { NextResponse } from "next/server";
import { chatWithFallback, getAiProviders } from "@/lib/server/ai-router";
import { getFirestoreDb } from "@/lib/server/firebase-admin";
import { validatePublicMessages } from "@/lib/server/public-ai-policy";

const buckets = new Map<string, { count: number; expires: number }>();
const WINDOW = 10 * 60_000;

// This local throttle complements the shared Firestore daily budget; it is not a distributed IP limit.
function allowLocal(ip: string) {
  const now = Date.now();
  for (const [key, value] of buckets) if (value.expires <= now) buckets.delete(key);
  if (buckets.size > 5000) return false;
  const bucket = buckets.get(ip) ?? { count: 0, expires: now + WINDOW };
  if (bucket.count >= 12) return false;
  bucket.count++;
  buckets.set(ip, bucket);
  return true;
}

async function reserveDailyBudget() {
  const db = getFirestoreDb();
  // Public LLM access must fail closed if a durable cost cap cannot be enforced.
  if (!db) throw new Error("budget unavailable");
  const configured = Number(process.env.PUBLIC_AI_DAILY_LIMIT ?? 200);
  const limit = Number.isInteger(configured) && configured >= 0 && configured <= 5000 ? configured : 200;
  const day = new Date().toISOString().slice(0, 10);
  const ref = db.collection("_service_limits").doc("public_ai_daily");
  return db.runTransaction(async tx => {
    const snapshot = await tx.get(ref);
    const data = snapshot.data();
    const count = data?.day === day && typeof data.count === "number" ? data.count : 0;
    if (count >= limit) return false;
    tx.set(ref, { day, count: count + 1 });
    return true;
  });
}

async function readBody(request: Request): Promise<string> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let result = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 16_384) { await reader.cancel(); throw new Error("too large"); }
    result += decoder.decode(value, { stream: true });
  }
  return result + decoder.decode();
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ ok: false, error: "JSON required." }, { status: 415 });
  }
  let messages;
  try { messages = validatePublicMessages(JSON.parse(await readBody(request)).messages); }
  catch { return NextResponse.json({ ok: false, error: "Please send a short message." }, { status: 400 }); }
  if (!messages) return NextResponse.json({ ok: false, error: "Please send a valid short conversation." }, { status: 400 });
  if (process.env.PUBLIC_AI_DISABLED === "true" || !getAiProviders().some(provider => provider.keys.length)) {
    return NextResponse.json({ ok: false, error: "The AI assistant is temporarily unavailable. Please contact our team." }, { status: 503 });
  }
  const ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
  if (!allowLocal(ip)) return NextResponse.json({ ok: false, error: "Too many requests. Please try again later." }, { status: 429 });
  try {
    if (!(await reserveDailyBudget())) return NextResponse.json({ ok: false, error: "The assistant has reached today's limit. Please try again tomorrow." }, { status: 429 });
    const reply = await chatWithFallback({
      messages: [{ role: "system", content: "You are Altraware Technology's helpful public website assistant in Dar es Salaam. Answer briefly in English or Kiswahili about our services, process, projects and starting prices. Websites start at TSh 350,000, apps at TSh 800,000, business systems at TSh 1,200,000; final quotes depend on scope. Never claim a project is booked or a message was sent. If unsure, say so and direct visitors to the contact page. Do not ask for passwords, financial records or sensitive personal details." }, ...messages],
      maxTokens: 360,
    });
    return NextResponse.json({ ok: true, content: reply.content }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ ok: false, error: "The AI assistant is temporarily unavailable. Please contact our team." }, { status: 503 });
  }
}
