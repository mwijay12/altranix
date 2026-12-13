import { NextResponse } from "next/server";
import { clientIdentity, contractStorage, noStore } from "@/lib/server/contracts-api";
import { listContracts } from "@/lib/server/contracts-store";
export async function GET(request:Request) {
  const email=await clientIdentity(request); if(!email) return NextResponse.json({error:"Verified Google sign-in required."},{status:401,headers:noStore});
  const storage=contractStorage(); if(!storage) return NextResponse.json({error:"Storage unavailable."},{status:503,headers:noStore});
  try { return NextResponse.json({contracts:await listContracts(storage.db,storage.key,email)},{headers:noStore}); } catch { return NextResponse.json({error:"Could not load your documents."},{status:503,headers:noStore}); }
}
