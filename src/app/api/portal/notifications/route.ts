import {NextResponse} from "next/server";
import {clientIdentity,contractStorage,noStore,readBounded,safeJsonRequest} from "@/lib/server/contracts-api";
import {saveNotificationToken,deleteNotificationToken,validPushToken,NotificationDeviceLimit} from "@/lib/server/client-updates";
async function change(request:Request,remove:boolean){
  const email=await clientIdentity(request);if(!email)return NextResponse.json({error:"Verified sign-in required."},{status:401,headers:noStore});
  if(!safeJsonRequest(request))return NextResponse.json({error:"Invalid request."},{status:400,headers:noStore});
  let input:unknown;try{input=await readBounded(request,8192);}catch{return NextResponse.json({error:"Invalid request."},{status:400,headers:noStore});}
  const token=input && typeof input==="object" && "token" in input ? input.token : null;
  if(!validPushToken(token))return NextResponse.json({error:"Invalid device token."},{status:400,headers:noStore});
  const storage=contractStorage();if(!storage)return NextResponse.json({error:"Notifications are not configured yet."},{status:503,headers:noStore});
  try{if(remove)await deleteNotificationToken(storage.db,storage.key,email,token);else await saveNotificationToken(storage.db,storage.key,email,token);return NextResponse.json({ok:true},{headers:noStore});}
  catch(error){if(error instanceof NotificationDeviceLimit)return NextResponse.json({error:"This account has reached its device limit. Disable notifications on an old device first."},{status:429,headers:noStore});return NextResponse.json({error:"Could not update notification settings."},{status:503,headers:noStore});}
}
export async function POST(request:Request){return change(request,false);}
export async function DELETE(request:Request){return change(request,true);}
