"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, LogOut } from "lucide-react";
import AuthSectionOne from "./auth-section-1";
import { adminFetch } from "@/lib/admin-fetch";
import { consumeGoogleRedirectToken, signInWithGooglePopup, signOutFirebaseClient } from "@/lib/firebase-client";

export function Component() {
  const [authenticated,setAuthenticated]=useState(false),[busy,setBusy]=useState(true),[error,setError]=useState("");
  useEffect(()=>{
    let active=true;
    async function init(){
      try {
        const token=await consumeGoogleRedirectToken();
        if(token){const res=await fetch("/api/admin/auth",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({idToken:token})});const data=await res.json();if(!res.ok){await signOutFirebaseClient();throw new Error(data.error || "Access denied.");}}
        const response=await adminFetch("/api/admin/auth");const data=await response.json();if(active)setAuthenticated(Boolean(response.ok && data.authenticated));
      } catch(e){if(active)setError(e instanceof Error?e.message:"Could not verify admin access.");}
      finally{if(active)setBusy(false);}
    }
    void init();return()=>{active=false;};
  },[]);
  async function google(){
    if(busy)return;setBusy(true);setError("");
    try{const result=await signInWithGooglePopup();if(!result)return;
      const response=await fetch("/api/admin/auth",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({idToken:result.idToken})});
      const data=await response.json();if(!response.ok){await signOutFirebaseClient();setAuthenticated(false);throw new Error(data.error || "This Google account is not authorized.");}
      setAuthenticated(true);window.dispatchEvent(new Event("altraware:admin-session"));
    }catch(e){setError(e instanceof Error?e.message:"Google sign-in failed.");}finally{setBusy(false);}
  }
  async function logout(){setBusy(true);try{await Promise.allSettled([fetch("/api/admin/auth",{method:"DELETE"}),signOutFirebaseClient()]);setAuthenticated(false);window.dispatchEvent(new Event("altraware:admin-session"));}finally{setBusy(false);}}
  return <AuthSectionOne kind="admin" onGoogle={()=>void google()} busy={busy} error={error}>{authenticated?<div className="mt-10 grid gap-3">
    <p className="mb-2 text-sm text-black/55">Your admin session is active for up to 10 minutes.</p>
    {[['/admin/workspace','Studio workspace'],['/admin/media','Site media & Cloudinary'],['/portal','Client portal']].map(([href,label])=><Link key={href} href={href} className="flex min-h-14 items-center justify-between rounded-xl border border-black/15 px-5 text-sm font-semibold hover:border-[#d85730]">{label}<ArrowUpRight size={18}/></Link>)}
    <button type="button" onClick={()=>void logout()} disabled={busy} className="mt-3 flex w-fit items-center gap-2 text-sm text-black/55 underline underline-offset-4"><LogOut size={16}/> Sign out</button>
  </div>:undefined}</AuthSectionOne>;
}
export default Component;
