import {NextResponse} from "next/server";
import {clientIdentity,contractStorage,noStore} from "@/lib/server/contracts-api";
import {listUpdates} from "@/lib/server/client-updates";
export async function GET(request:Request){
  const email=await clientIdentity(request);if(!email)return NextResponse.json({error:"Verified sign-in required."},{status:401,headers:noStore});
  const storage=contractStorage();if(!storage)return NextResponse.json({error:"Client updates are not configured yet."},{status:503,headers:noStore});
  try{return NextResponse.json({updates:await listUpdates(storage.db,storage.key,email)},{headers:noStore});}catch{return NextResponse.json({error:"Could not load your updates."},{status:503,headers:noStore});}
}
