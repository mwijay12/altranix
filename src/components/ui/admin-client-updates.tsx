"use client";
import {useState,type FormEvent} from "react";
import {Send} from "lucide-react";
import {adminFetch} from "@/lib/admin-fetch";
import s from "./admin.module.css";
export function AdminClientUpdates({defaultEmail=""}:{defaultEmail?:string}){
  const [email,setEmail]=useState(defaultEmail),[subject,setSubject]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
  async function send(e:FormEvent){e.preventDefault();if(busy)return;if(!window.confirm(`Publish this private update to ${email.trim()}? Verify the address carefully.`))return;setBusy(true);setError("");setNotice("");
    try{const response=await adminFetch("/api/admin/updates",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,subject,message})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not save update.");setSubject("");setMessage("");
      const push=data.push as {accepted:number;devices:number;available:boolean};setNotice(!push.available?"Update saved in the portal; push notifications are unavailable.":push.devices===0?"Update saved in the portal; no notification devices are registered.":`Update saved. Firebase accepted ${push.accepted} of ${push.devices} device notifications; actual delivery is not guaranteed.`);
    }catch(e){setError(e instanceof Error?e.message:"Could not save update.");}finally{setBusy(false);}
  }
  return <section className={s.backupBox} style={{marginTop:20}}><h3>Send a client portal update</h3><p>The client must sign in with this verified email. Notifications contain no message details; the full update appears in their portal.</p>
    <form onSubmit={send} style={{display:"grid",gap:10}}>
      <label>Client email<input required type="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} style={{display:"block",width:"100%",padding:10,border:"1px solid #aaa",borderRadius:8}}/></label>
      <label>Subject<input required maxLength={160} value={subject} onChange={e=>setSubject(e.target.value)} style={{display:"block",width:"100%",padding:10,border:"1px solid #aaa",borderRadius:8}}/></label>
      <label>Detailed update<textarea required maxLength={6000} rows={4} value={message} onChange={e=>setMessage(e.target.value)} style={{display:"block",width:"100%",padding:10,border:"1px solid #aaa",borderRadius:8}}/></label>
      <button type="submit" className={s.primary} disabled={busy}><Send size={15}/>{busy?"Sending…":"Publish update"}</button>
    </form>{notice && <p role="status">{notice}</p>}{error && <p role="alert" style={{color:"#b91c1c"}}>{error}</p>}
  </section>;
}
