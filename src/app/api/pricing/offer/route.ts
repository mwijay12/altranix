import { NextResponse } from "next/server";
import { getPublicPricingOffer } from "@/lib/server/pricing-offer-store";

export async function GET() {
  try {
    const offer = await getPublicPricingOffer();
    return NextResponse.json(
      { ok: true, offer },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch {
    return NextResponse.json({ ok: true, offer: { active: false } }, { status: 200 });
  }
}
