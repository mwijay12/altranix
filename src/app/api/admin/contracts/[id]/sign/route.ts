import { NextResponse } from "next/server";
import { getAdminIdentity } from "@/lib/server/admin-auth";
import { contractStorage, noStore, readBounded, safeJsonRequest, validContractId, validSignatureInput } from "@/lib/server/contracts-api";
import { ContractConflict, signContract } from "@/lib/server/contracts-store";
export async function POST(request:Request,{params}:{params:Promise<{id:string}>}) {
  const identity=await getAdminIdentity(); if(!identity.authenticated) return NextResponse.json({error:"Admin authentication required."},{status:401,headers:noStore});
  const {id}=await params; if(!validContractId(id) || !safeJsonRequest(request)) return NextResponse.json({error:"Invalid request."},{status:400,headers:noStore});
  let value:unknown; try { value=await readBounded(request); } catch { return NextResponse.json({error:"Invalid signature."},{status:400,headers:noStore}); }
  if(!validSignatureInput(value)) return NextResponse.json({error:"Invalid signature or consent."},{status:400,headers:noStore});
  const storage=contractStorage(); if(!storage) return NextResponse.json({error:"Storage unavailable."},{status:503,headers:noStore});
  try { return NextResponse.json({contract:await signContract(storage.db,storage.key,id,"admin", identity.email ?? "Authenticated admin session", {...value,name:value.name.trim()})},{headers:noStore}); }
  catch(error) { return NextResponse.json({error:error instanceof ContractConflict ? error.message : "Could not sign document."},{status:error instanceof ContractConflict?409:503,headers:noStore}); }
}
