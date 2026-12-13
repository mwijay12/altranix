"use client";
import { useCallback, useEffect, useState } from "react";
import type { User } from "firebase/auth";
import type { ContractRecord } from "@/lib/contracts/model";
import type { SignatureResult } from "./signature-pad";
import { ContractViewer } from "./contract-viewer";
import styles from "@/app/portal/portal.module.css";

export function PortalContracts({user}:{user:User}) {
  const [contracts,setContracts]=useState<ContractRecord[]>([]),[selected,setSelected]=useState<string|null>(null),[error,setError]=useState(""),[loading,setLoading]=useState(true);
  const load=useCallback(async(signal?:AbortSignal)=>{setLoading(true);setError("");try{const token=await user.getIdToken();const response=await fetch("/api/portal/contracts",{headers:{Authorization:`Bearer ${token}`},cache:"no-store",signal});const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not load documents.");if(!signal?.aborted)setContracts(data.contracts);}catch(e){if(!signal?.aborted)setError(e instanceof Error?e.message:"Could not load documents.");}finally{if(!signal?.aborted)setLoading(false);}},[user]);
  // The effect synchronizes this panel with the signed-in user’s remote records.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(()=>{const controller=new AbortController();void load(controller.signal);return ()=>controller.abort();},[load]);
  const current=contracts.find(c=>c.id===selected);
  const sign=async(result:SignatureResult)=>{if(!current)return;const token=await user.getIdToken();const response=await fetch(`/api/portal/contracts/${current.id}/sign`,{method:"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify({name:result.name,png:result.png,method:result.method,documentHash:current.documentHash,consent:true})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Signature was not saved.");setContracts(items=>items.map(item=>item.id===current.id?data.contract:item));};
  return <section className={styles.timeline} aria-labelledby="portal-contracts-title"><div className={styles.timelineHead}><div><p className={styles.kicker}>YOUR DOCUMENTS</p><h2 id="portal-contracts-title">Review &amp; sign.</h2><p>Only documents assigned to your verified Google email are shown. Review the entire version before signing.</p></div><button type="button" onClick={()=>void load()} disabled={loading}>Refresh</button></div>
    {loading&&<p role="status">Loading documents…</p>}{error&&<p role="alert">{error}</p>}{!loading&&!error&&contracts.length===0&&<p>No documents shared with this email yet. Ask Altraware to publish one for you.</p>}
    {contracts.map(c=><button key={c.id} type="button" onClick={()=>setSelected(c.id)} style={{display:"block",width:"100%",textAlign:"left",padding:14,margin:"8px 0",border:"1px solid #e1ddd5",borderRadius:10,background:"white",color:"#171717",cursor:"pointer"}}><strong>{c.snapshot.number} · {c.snapshot.project}</strong><br/><small>{c.clientSignature?"You signed":"Awaiting your signature"} · {c.adminSignature?"Altraware signed":"Altraware pending"}</small></button>)}
    {current&&<ContractViewer key={current.id} record={current} actor="client" onSign={sign}/>}<p style={{fontSize:12,color:"#686966"}}>Electronic signatures record your consent and the sign-in used; legal requirements may vary. Download a copy after both parties sign.</p>
  </section>;
}
