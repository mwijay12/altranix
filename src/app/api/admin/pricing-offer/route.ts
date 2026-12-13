import { NextResponse } from "next/server";
import { getAdminIdentity } from "@/lib/server/admin-auth";
import {
  getStoredPricingOffer,
  savePricingOffer,
  validatePricingOfferInput,
} from "@/lib/server/pricing-offer-store";

const noStore = { "Cache-Control": "no-store" };

export async function GET() {
  const identity = await getAdminIdentity();
  if (!identity.authenticated) {
    return NextResponse.json({ ok: false, error: "Admin authentication required." }, { status: 401, headers: noStore });
  }
  const offer = await getStoredPricingOffer();
  return NextResponse.json({ ok: true, offer }, { headers: noStore });
}

export async function PUT(request: Request) {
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload." }, { status: 400, headers: noStore });
  }

  const validated = validatePricingOfferInput(body, identity.email);
  if (!validated.ok) {
    return NextResponse.json({ ok: false, error: validated.error }, { status: 400, headers: noStore });
  }

  const saved = await savePricingOffer(validated.offer);
  return NextResponse.json({ ok: true, offer: saved }, { headers: noStore });
}
