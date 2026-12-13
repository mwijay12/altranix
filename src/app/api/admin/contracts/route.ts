import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/server/admin-auth";
import { contractStorage, noStore, readBounded, safeJsonRequest } from "@/lib/server/contracts-api";
import { createContract, listContracts } from "@/lib/server/contracts-store";
import { canonicalContract, isContractSnapshot } from "@/lib/contracts/model";
export async function GET() {
  if (!await isAdminAuthenticated()) return NextResponse.json({error:"Admin authentication required."},{status:401,headers:noStore});
  const storage=contractStorage(); if (!storage) return NextResponse.json({error:"Storage unavailable."},{status:503,headers:noStore});
  try { return NextResponse.json({contracts:await listContracts(storage.db,storage.key)},{headers:noStore}); } catch { return NextResponse.json({error:"Could not load documents."},{status:503,headers:noStore}); }
}
export async function POST(request:Request) {
  if (!await isAdminAuthenticated()) return NextResponse.json({error:"Admin authentication required."},{status:401,headers:noStore});
  if (!safeJsonRequest(request)) return NextResponse.json({error:"Invalid request."},{status:400,headers:noStore});
  let input:unknown; try { input=await readBounded(request); } catch { return NextResponse.json({error:"Invalid or oversized document."},{status:400,headers:noStore}); }
  if (!isContractSnapshot(input)) return NextResponse.json({error:"Complete the client, pricing, agreement and terms before publishing."},{status:400,headers:noStore});
  const storage=contractStorage(); if(!storage) return NextResponse.json({error:"Storage unavailable."},{status:503,headers:noStore});
  try { return NextResponse.json({contract:await createContract(storage.db,storage.key,canonicalContract(input))},{status:201,headers:noStore}); } catch { return NextResponse.json({error:"Could not publish document."},{status:503,headers:noStore}); }
}
