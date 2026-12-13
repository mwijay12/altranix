import { getFirebaseAuth, getFirestoreDb } from "./firebase-admin";
import { verifiedEmail } from "./token-policy";
import { workspaceEncryptionKey } from "./workspace-crypto";
import { isPngData } from "../contracts/model";

export const noStore = { "Cache-Control": "no-store" };
export function contractStorage() { const db=getFirestoreDb(), key=workspaceEncryptionKey(); return db && key ? {db,key} : null; }
export async function clientIdentity(request: Request): Promise<string | null> {
  const header=request.headers.get("authorization") || "";
  if (!header.startsWith("Bearer ")) return null;
  const auth=await getFirebaseAuth(); if (!auth) return null;
  try { return verifiedEmail(await auth.verifyIdToken(header.slice(7).trim(), true))?.trim().toLowerCase() ?? null; } catch { return null; }
}
export function safeJsonRequest(request:Request) { return request.headers.get("sec-fetch-site") !== "cross-site" && request.headers.get("content-type")?.toLowerCase().startsWith("application/json"); }
export async function readBounded(request: Request, max=300000): Promise<unknown> {
  if (!request.body) throw new Error("Missing body");
  const reader=request.body.getReader(); const decoder=new TextDecoder(); let size=0, text="";
  while (true) { const part=await reader.read(); if(part.done) break; size+=part.value.byteLength; if(size>max){await reader.cancel();throw new Error("Too large");} text+=decoder.decode(part.value,{stream:true}); }
  return JSON.parse(text+decoder.decode());
}
export function validSignatureInput(value: unknown): value is {name:string; png:string; method:"draw"|"type"|"upload"|"saved"; documentHash:string; consent:true} {
  if (!value || typeof value !== "object") return false;
  const v=value as Record<string,unknown>;
  if (v.consent !== true || typeof v.name !== "string" || !v.name.trim() || v.name.length > 120 || !isPngData(v.png,120000) || !["draw","type","upload","saved"].includes(v.method as string) || typeof v.documentHash !== "string" || !/^[a-f0-9]{64}$/.test(v.documentHash)) return false;
  const data=Buffer.from(v.png.slice("data:image/png;base64,".length),"base64");
  return data.length > 32 && data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) && data.subarray(12,16).toString() === "IHDR" && data.readUInt32BE(16) > 0 && data.readUInt32BE(16) <= 1600 && data.readUInt32BE(20) > 0 && data.readUInt32BE(20) <= 1600;
}
export function validContractId(id:string) { return /^[a-zA-Z0-9]{20}$/.test(id); }
