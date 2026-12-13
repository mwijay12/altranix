"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { onIdTokenChanged } from "firebase/auth";
import { adminFetch } from "@/lib/admin-fetch";
import { getFirebaseClientAuth } from "@/lib/firebase-client";

/** Private admin UI is mounted only after server authorization of the current identity. */
export function AdminGuard({children}:{children:ReactNode}) {
  const [status,setStatus]=useState<"checking"|"allowed"|"denied"|"error">("checking");
  useEffect(()=>{
    let active=true, generation=0, lastUser:string|null|undefined;
    const verify=async(hide:boolean)=>{
      const current=++generation;if(hide && active)setStatus("checking");
      try { const res=await adminFetch("/api/admin/auth");if(!res.ok)throw new Error("Auth unavailable");const data=await res.json() as {authenticated?:boolean};
        if(active && current===generation)setStatus(data.authenticated?"allowed":"denied");
      }catch{if(active && current===generation)setStatus(previous=>!hide && previous==="allowed" ? previous : "error");}
    };
    const auth=getFirebaseClientAuth();
    const unsubscribe=auth?onIdTokenChanged(auth,user=>{const uid=user?.uid??null;const changed=lastUser!==uid;lastUser=uid;void verify(changed);}):undefined;
    if(!auth)void verify(false);
    const focus=()=>{if(!document.hidden)void verify(false);};document.addEventListener("visibilitychange",focus);
    return ()=>{active=false;generation++;unsubscribe?.();document.removeEventListener("visibilitychange",focus);};
  },[]);
  if(status==="allowed")return <>{children}</>;
  return <main style={{minHeight:"60vh",display:"grid",placeItems:"center",padding:24}}><div role="status" style={{maxWidth:520,textAlign:"center"}}>
    <h1>{status==="checking"?"Checking admin access…":status==="error"?"Could not verify access":"Admin access locked"}</h1>
    <p>{status==="checking"?"Please wait.":status==="error"?"Check your connection and reload. No admin access was granted.":"The current Google account does not match an authorized admin session, or the session has expired. Sign in again with an authorized team account."}</p>
    {status!=="checking" && <Link href="/admin">Go to admin sign in</Link>}
  </div></main>;
}
