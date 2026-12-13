import { cookies, headers } from "next/headers";
import { getAllowedAdminEmails, verifyAdminFirebaseToken } from "./firebase-admin";
import { createSignedSession, SESSION_TTL_MS, verifySessionDetails, type SessionPrincipal } from "./admin-session";

const COOKIE_NAME = "altraware_admin_session";
function getMasterKey(): string { return process.env.ADMIN_MASTER_KEY?.trim() ?? ""; }
export type AdminIdentity = { authenticated: boolean; via?: "firebase"; email?: string; uid?: string; expiresAt?: number };
async function cookieIdentity(): Promise<AdminIdentity> {
  const token=(await cookies()).get(COOKIE_NAME)?.value;
  const session=verifySessionDetails(token,getMasterKey());
  if(!session)return {authenticated:false};
  if(session.principal.via==="firebase") {
    if(!getAllowedAdminEmails().includes(session.principal.email))return {authenticated:false};
    return {authenticated:true,via:"firebase",email:session.principal.email,uid:session.principal.uid,expiresAt:session.expiresAt};
  }
  return {authenticated:false};
}
/** Server page gate. Actual private data and mutations also require getAdminIdentity. */
export async function isAdminPageAuthenticated(): Promise<boolean> { return (await cookieIdentity()).authenticated; }
/** Browser Google sessions require a current, matching verified ID token on every API call. */
export async function getAdminIdentity(): Promise<AdminIdentity> {
  const session=await cookieIdentity();
  const reqHeaders=await headers();
  const site=reqHeaders.get("sec-fetch-site");
  if (site === "cross-site" || site === "same-site") return {authenticated:false};
  const authHeader=reqHeaders.get("authorization") || "";
  if(authHeader) {
    if(!authHeader.startsWith("Bearer "))return {authenticated:false};
    const verified=await verifyAdminFirebaseToken(authHeader.slice(7).trim());
    if(!verified)return {authenticated:false};
    // Browser sessions must have a current server cookie; mobile API clients can
    // authenticate with an authorized bearer alone and do not send Fetch Metadata.
    if(site && !session.authenticated)return {authenticated:false};
    if(session.authenticated && session.via==="firebase" && (session.uid!==verified.uid || session.email!==verified.email))return {authenticated:false};
    return {authenticated:true,via:"firebase",email:verified.email,uid:verified.uid,expiresAt:Math.min(verified.expiresAt,session.expiresAt ?? verified.expiresAt)};
  }
  return {authenticated:false};
}
export async function isAdminAuthenticated():Promise<boolean>{return (await getAdminIdentity()).authenticated;}
export async function setAdminSessionCookie(expiresAt:number,principal:Extract<SessionPrincipal, {via:"firebase"}>):Promise<void>{
  const store=await cookies(),now=Date.now();const end=Math.min(expiresAt??now+SESSION_TTL_MS,now+SESSION_TTL_MS);
  const token=createSignedSession(getMasterKey(),now,end,principal);
  store.set(COOKIE_NAME,token,{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/",maxAge:Math.max(0,Math.floor((end-now)/1000))});
}
export async function clearAdminSessionCookie():Promise<void>{(await cookies()).delete(COOKIE_NAME);}
