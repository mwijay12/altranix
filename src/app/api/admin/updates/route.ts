import {NextResponse} from "next/server";
import {isAdminAuthenticated} from "@/lib/server/admin-auth";
import {contractStorage,noStore,readBounded,safeJsonRequest} from "@/lib/server/contracts-api";
import {getFirebaseMessaging} from "@/lib/server/firebase-admin";
import {normalizeClientEmail,notifyClient,saveUpdate,validClientEmail} from "@/lib/server/client-updates";
export async function POST(request:Request){
  if(!await isAdminAuthenticated())return NextResponse.json({error:"Admin authentication required."},{status:401,headers:noStore});
  if(!safeJsonRequest(request))return NextResponse.json({error:"Invalid request."},{status:400,headers:noStore});
  let input:unknown;try{input=await readBounded(request,16000);}catch{return NextResponse.json({error:"Invalid or oversized update."},{status:400,headers:noStore});}
  if(!input || typeof input!=="object")return NextResponse.json({error:"Invalid update."},{status:400,headers:noStore});
  const v=input as Record<string,unknown>,email=typeof v.email==="string"?normalizeClientEmail(v.email):"",subject=typeof v.subject==="string"?v.subject.trim():"",message=typeof v.message==="string"?v.message.trim():"";
  if(!validClientEmail(email)||!subject||subject.length>160||!message||message.length>6000)return NextResponse.json({error:"Enter a valid client email, subject and update."},{status:400,headers:noStore});
  const storage=contractStorage();if(!storage)return NextResponse.json({error:"Client updates are not configured yet."},{status:503,headers:noStore});
  try{
    const update=await saveUpdate(storage.db,storage.key,{email,subject,message});
    // Saving is authoritative; a push failure must not cause a duplicate update.
    let push:{accepted:number;devices:number;available:boolean}={accepted:0,devices:0,available:false};
    try{push=await notifyClient(storage.db,storage.key,getFirebaseMessaging(),email);}catch{ /* Portal update remains available. */ }
    return NextResponse.json({ok:true,id:update.id,push},{status:201,headers:noStore});
  }catch{return NextResponse.json({error:"Could not save the client update."},{status:503,headers:noStore});}
}
