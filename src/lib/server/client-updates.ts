import crypto from "node:crypto";
import type { Firestore } from "firebase-admin/firestore";
import type { Messaging } from "firebase-admin/messaging";
import { encryptWorkspace, decryptWorkspace } from "./workspace-crypto.ts";

export type ClientUpdate = {id:string;email:string;subject:string;message:string;createdAt:string};
export function normalizeClientEmail(email:string) { return email.trim().toLowerCase(); }
export function validClientEmail(email:string) { return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
export function privateEmailIndex(email:string,key:Buffer) {
  const derived=crypto.hkdfSync("sha256",key,Buffer.alloc(0),Buffer.from("altraware-client-updates-index-v1"),32);
  return crypto.createHmac("sha256",Buffer.from(derived)).update(normalizeClientEmail(email)).digest("hex");
}
function tokenId(token:string){return crypto.createHash("sha256").update(token).digest("hex");}
export function validPushToken(token:unknown):token is string { return typeof token==="string" && token.length>=40 && token.length<=4096 && /^[A-Za-z0-9_.:\-]+$/.test(token); }
export async function saveUpdate(db:Firestore,key:Buffer,entry:{email:string;subject:string;message:string}) {
  const email=normalizeClientEmail(entry.email), ref=db.collection("client_updates").doc();
  const record:ClientUpdate={id:ref.id,email,subject:entry.subject,message:entry.message,createdAt:new Date().toISOString()};
  await ref.create({emailIndex:privateEmailIndex(email,key),createdAt:record.createdAt,encrypted:encryptWorkspace(JSON.stringify(record),key)});
  return record;
}
export async function listUpdates(db:Firestore,key:Buffer,email:string) {
  const normalized=normalizeClientEmail(email);
  const docs=await db.collection("client_updates").where("emailIndex","==",privateEmailIndex(normalized,key)).limit(100).get();
  return docs.docs.map(doc=>JSON.parse(decryptWorkspace(doc.data().encrypted,key)) as ClientUpdate)
    .filter(item=>item.email===normalized).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
}
export class NotificationDeviceLimit extends Error {}
export async function saveNotificationToken(db:Firestore,key:Buffer,email:string,token:string) {
  const normalized=normalizeClientEmail(email),collection=db.collection("client_notification_devices"),ref=collection.doc(tokenId(token));
  const index=privateEmailIndex(normalized,key),encrypted=encryptWorkspace(JSON.stringify({email:normalized,token}),key);
  // Bound storage and fan-out even if a registered client generates many tokens.
  await db.runTransaction(async tx=>{
    const current=await tx.get(ref);
    const owned=await tx.get(collection.where("emailIndex","==",index).limit(20));
    if(owned.size>=20 && current.data()?.emailIndex!==index)throw new NotificationDeviceLimit();
    // A browser token belongs to only the most recently opted-in account.
    tx.set(ref,{emailIndex:index,encrypted,updatedAt:new Date().toISOString()});
  });
}
export async function deleteNotificationToken(db:Firestore,key:Buffer,email:string,token:string) {
  const ref=db.collection("client_notification_devices").doc(tokenId(token));
  await db.runTransaction(async tx=>{const doc=await tx.get(ref); if(doc.exists && doc.data()?.emailIndex===privateEmailIndex(email,key))tx.delete(ref);});
}
export async function notifyClient(db:Firestore,key:Buffer,messaging:Messaging | null,email:string) {
  if (!messaging) return {accepted:0,devices:0,available:false};
  const normalized=normalizeClientEmail(email);
  const docs=await db.collection("client_notification_devices").where("emailIndex","==",privateEmailIndex(normalized,key)).limit(50).get();
  const devices=docs.docs.map(doc=>({doc,entry:JSON.parse(decryptWorkspace(doc.data().encrypted,key)) as {email:string;token:string}})).filter(x=>x.entry.email===normalized && validPushToken(x.entry.token));
  if(!devices.length)return {accepted:0,devices:0,available:true};
  const response=await messaging.sendEachForMulticast({tokens:devices.map(x=>x.entry.token),data:{title:"Altraware client portal",body:"You have a new update. Sign in to view it.",url:"/portal"},webpush:{headers:{TTL:"86400"}}});
  await Promise.allSettled(response.responses.map(async (r,i)=>{
    if(!r.success && ["messaging/registration-token-not-registered","messaging/invalid-registration-token"].includes(r.error?.code||"")) {
      // A shared browser may have opted into a different account during sending.
      await deleteNotificationToken(db,key,normalized,devices[i].entry.token);
    }
  }));
  return {accepted:response.successCount,devices:devices.length,available:true};
}
