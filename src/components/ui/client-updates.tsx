"use client";
import { useCallback, useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { Bell, RefreshCw } from "lucide-react";
import { getFirebaseClientApp } from "@/lib/firebase-client";
import styles from "@/app/portal/portal.module.css";

type Update={id:string;subject:string;message:string;createdAt:string};
const publicVapidKey=process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
async function activeWorker() {
  const registration=await navigator.serviceWorker.register("/client-notifications-sw.js",{scope:"/client-push/"});
  if(registration.active)return registration;
  const worker=registration.installing || registration.waiting;
  if(!worker)throw new Error("Could not start the notification service.");
  await new Promise<void>((resolve,reject)=>{
    const timer=window.setTimeout(()=>{worker.removeEventListener("statechange",onChange);reject(new Error("Notification service took too long to start."));},10000);
    const onChange=()=>{if(worker.state==="activated" || worker.state==="redundant"){window.clearTimeout(timer);worker.removeEventListener("statechange",onChange);if(worker.state==="activated") resolve(); else reject(new Error("Notification service could not start."));}};
    worker.addEventListener("statechange",onChange);onChange();
  });
  return registration;
}
async function requestForUser(user:User,url:string,init:RequestInit={}){
  const token=await user.getIdToken();const headers=new Headers(init.headers);headers.set("Authorization",`Bearer ${token}`);
  return fetch(url,{...init,headers,cache:"no-store"});
}
export function ClientUpdates({user}:{user:User}){
  const [updates,setUpdates]=useState<Update[]>([]),[error,setError]=useState(""),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true);
  const load=useCallback(async(signal?:AbortSignal)=>{setLoading(true);setError("");try{const response=await requestForUser(user,"/api/portal/updates",{signal});const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not load updates.");if(!signal?.aborted)setUpdates(data.updates);}catch(e){if(!signal?.aborted)setError(e instanceof Error?e.message:"Could not load updates.");}finally{if(!signal?.aborted)setLoading(false);}},[user]);
  useEffect(()=>{const controller=new AbortController();queueMicrotask(()=>{if(!controller.signal.aborted)void load(controller.signal);});return()=>controller.abort();},[load]);
  async function notifications(enable:boolean){
    setNotice("");setError("");
    if(!publicVapidKey || !getFirebaseClientApp()){setError("Browser notifications are not configured yet. You can still view updates here.");return;}
    if(!("Notification" in window) || !("serviceWorker" in navigator) || !window.isSecureContext){setError("Notifications are not supported in this browser. You can still view updates here.");return;}
    setBusy(true);
    try{
      if(enable){const permission=await Notification.requestPermission();if(permission!=="granted")throw new Error("Notification permission was not granted. You can change it in your browser settings.");}
      else if(Notification.permission!=="granted")throw new Error("Notifications are already blocked or disabled in your browser settings.");
      const messaging=await import("firebase/messaging");if(!await messaging.isSupported())throw new Error("This browser does not support Firebase notifications.");
      const app=getFirebaseClientApp();if(!app)throw new Error("Notifications are not configured yet.");
      const instance=messaging.getMessaging(app),registration=await activeWorker();
      const token=await messaging.getToken(instance,{vapidKey:publicVapidKey,serviceWorkerRegistration:registration});
      if(!token)throw new Error("Could not register this device for notifications.");
      const response=await requestForUser(user,"/api/portal/notifications",{method:enable?"POST":"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({token})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not update notification settings.");
      if(!enable)await messaging.deleteToken(instance);
      setNotice(enable?"Notifications enabled for this browser. Delivery depends on your device and browser settings.":"Notifications disabled for this browser.");
    }catch(e){setError(e instanceof Error?e.message:"Could not update notifications.");}finally{setBusy(false);}
  }
  return <section className={styles.project} style={{marginTop:24}} aria-labelledby="client-updates-title">
    <div className={styles.cardTop}><span>YOUR PRIVATE INBOX</span><span className={styles.status}>{updates.length} UPDATE(S)</span></div>
    <h2 id="client-updates-title">Updates from Altraware</h2>
    <p>Project details shared by the team appear here. Notifications are optional and show no private details.</p>
    <div style={{display:"flex",gap:10,flexWrap:"wrap",margin:"18px 0"}}>
      <button type="button" className={styles.primary} disabled={busy} onClick={()=>void notifications(true)}><Bell size={16}/> Enable notifications</button>
      <button type="button" className={styles.secondary} disabled={busy} onClick={()=>void notifications(false)}>Disable on this browser</button>
      <button type="button" className={styles.secondary} disabled={loading} onClick={()=>void load()}><RefreshCw size={15}/> Refresh</button>
    </div>
    {notice && <p role="status">{notice}</p>}{error && <p role="alert" style={{color:"#b91c1c"}}>{error}</p>}
    {loading?<p>Loading updates…</p>:updates.length?<div style={{display:"grid",gap:12}}>{updates.map(update=><article key={update.id} style={{border:"1px solid #dedbd5",borderRadius:12,padding:16,overflowWrap:"anywhere"}}><strong>{update.subject}</strong><p style={{whiteSpace:"pre-wrap"}}>{update.message}</p><small>{new Date(update.createdAt).toLocaleString()}</small></article>)}</div>:!error && <p>No updates yet. Your team will post them here.</p>}
    <p style={{fontSize:12,marginTop:15}}>Displaying up to 100 updates. If your browser does not support push, check back here for messages.</p>
  </section>;
}
