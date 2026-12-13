"use client";
import { adminFetch } from "@/lib/admin-fetch";
import { useEffect, useState } from "react";
import { type Client, type DocumentDraft } from "./admin-data";
import { type ContractRecord, type ContractSnapshot, isContractSnapshot } from "@/lib/contracts/model";
import { type SignatureResult } from "./signature-pad";
import { ContractViewer } from "./contract-viewer";
import s from "./admin.module.css";

export function ContractAdmin({draft,client,dirty,saved}:{draft:DocumentDraft;client?:Client;dirty:boolean;saved:boolean}) {
  const [records,setRecords]=useState<ContractRecord[]>([]),[selected,setSelected]=useState<string|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  const current=records.find(r=>r.id===selected);
  useEffect(()=>{let active=true;adminFetch("/api/admin/contracts",{cache:"no-store"}).then(async r=>{const data=await r.json();if(!r.ok)throw new Error(data.error||"Could not load published documents.");if(active)setRecords(data.contracts);}).catch(e=>{if(active)setError(e.message);});return ()=>{active=false;};},[]);
  const publish=async()=>{
    if(!client || !saved || dirty){setError("Save the document and allow cloud sync before publishing.");return;}
    const snapshot:ContractSnapshot={number:draft.number,kind:draft.kind,date:draft.date,dueDate:draft.dueDate,project:draft.project,clientName:client.name,clientOrganisation:client.organisation,clientEmail:client.email.trim().toLowerCase(),items:draft.items.map(i=>({description:i.description,quantity:i.quantity,unitPrice:i.unitPrice})),discount:draft.discount,taxRate:draft.taxRate,terms:draft.terms,agreement:draft.agreement?.trim()||"",payments:draft.payments.map(p=>({amount:p.amount,date:p.date,note:p.note})),...(draft.clientLogo?{clientLogo:draft.clientLogo}:{}),...(draft.language?{language:draft.language}:{}),...(draft.offer?{offer:draft.offer}:{})};
    if(!isContractSnapshot(snapshot)){setError("Add a valid client name, organization and email, terms, and agreement. Check that an offer's original price exceeds the final price.");return;}
    if(!window.confirm(`Publish an immutable copy for ${snapshot.clientEmail}? The client will see it after verified-email sign-in. Review the language, payment terms, logo and all custom text first. Changes require a new version.`))return;
    setBusy(true);setError("");try{const response=await adminFetch("/api/admin/contracts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(snapshot)});const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not publish.");setRecords(r=>[data.contract,...r]);setSelected(data.contract.id);}catch(e){setError(e instanceof Error?e.message:"Could not publish.");}finally{setBusy(false);}
  };
  const sign=async(result:SignatureResult)=>{if(!current)return;const response=await adminFetch(`/api/admin/contracts/${current.id}/sign`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:result.name,png:result.png,method:result.method,documentHash:current.documentHash,consent:true})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Signature not saved.");setRecords(r=>r.map(x=>x.id===current.id?data.contract:x));};
  return <section className={s.panel}><div className={s.panelHead}><div><span className={s.kicker}>REMOTE AGREEMENTS</span><h2>Share &amp; sign</h2><p>Publish an exact version for the client’s verified email address. Both parties review and sign independently.</p></div></div>
    <p className={s.feedback}>A signature is an electronic record, not proof of identity beyond the sign-in used or a guarantee of legal validity. Confirm local requirements. Previously published versions cannot be edited.</p>
    <button type="button" className={s.primary} disabled={busy||!saved||dirty} onClick={()=>void publish()}>{busy?"Publishing…":"Publish this version"}</button>
    {error&&<p className={s.feedback} role="alert">{error}</p>}
    <button type="button" className={s.secondary} onClick={async()=>{setError("");try{const response=await adminFetch("/api/admin/contracts",{cache:"no-store"});const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not refresh.");setRecords(data.contracts);}catch(e){setError(e instanceof Error?e.message:"Could not refresh.");}}}>Refresh signed status</button>
    {records.length>0&&<div className={s.quoteList}><strong>Published versions (up to 100)</strong>{records.map(r=><button className={s.quoteSelect} key={r.id} onClick={()=>setSelected(r.id)}><strong>{r.snapshot.number} · {r.snapshot.clientOrganisation}</strong><span>{new Date(r.createdAt).toLocaleString()} · {r.adminSignature?"Admin signed":"Admin pending"} · {r.clientSignature?"Client signed":"Client pending"}</span></button>)}</div>}
    {current&&<ContractViewer key={current.id} record={current} actor="admin" onSign={sign}/>}</section>;
}
