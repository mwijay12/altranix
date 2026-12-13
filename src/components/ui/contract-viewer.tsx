"use client";
import { useRef, useState } from "react";
import { SignaturePad, type SignatureResult } from "./signature-pad";
import { type ContractRecord, contractTotal } from "@/lib/contracts/model";
import { money } from "./admin-data";
import s from "./contract-viewer.module.css";

export function ContractViewer({record,actor,onSign}:{record:ContractRecord;actor:"admin"|"client";onSign:(signature:SignatureResult)=>Promise<void>}){
  const cardRef=useRef<HTMLElement>(null), signing=useRef(false);
  const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const d=record.snapshot, own=actor==="admin"?record.adminSignature:record.clientSignature;
  const paid=d.payments.reduce((sum,p)=>sum+p.amount,0);
  const print=async()=>{
    if (!cardRef.current) return;
    const wrapper=document.createElement("div");wrapper.className="contract-print-container";
    wrapper.appendChild(cardRef.current.cloneNode(true));document.body.appendChild(wrapper);document.body.classList.add("contract-printing");
    const cleanup=()=>{wrapper.remove();document.body.classList.remove("contract-printing");window.removeEventListener("afterprint",cleanup);};
    window.addEventListener("afterprint",cleanup);
    await Promise.all(Array.from(wrapper.querySelectorAll("img")).map(img=>img.decode().catch(()=>undefined)));
    window.print();
  };
  const sign=async(result:SignatureResult)=>{if(signing.current)return;signing.current=true;setBusy(true);setError("");try{await onSign(result);setOpen(false);}catch(e){setError(e instanceof Error?e.message:"Could not save signature.");}finally{signing.current=false;setBusy(false);}};
  return <>
    <article ref={cardRef} className={s.card}>
      <div className={s.top}><div className={s.brand}><img src="/altraware-logo.png" alt="Altraware logo"/><b>altraware.</b></div>{d.clientLogo && <img className={s.clientLogo} src={d.clientLogo} alt={`${d.clientOrganisation} logo`}/>}</div>
      <p className={s.kicker}>ALTRAWARE × {d.clientOrganisation.toUpperCase()}</p><h2>{d.kind === "invoice"?"Invoice":"Quotation"} &amp; agreement</h2>
      <div className={s.meta}><div><small>PREPARED FOR</small><p><strong>{d.clientOrganisation}</strong><br/>{d.clientName}<br/>{d.clientEmail}</p></div><div><small>DOCUMENT</small><p>{d.number}<br/>{d.date}{d.dueDate && <><br/>Due: {d.dueDate}</>}</p></div></div>
      <p className={s.kicker}>PROJECT</p><h3>{d.project}</h3>
      {d.items.map((item,i)=><div key={i} className={s.line}><span>{item.description}<br/><small>{item.quantity} × {money(item.unitPrice)}</small></span><strong>{money(Math.round(item.quantity*item.unitPrice))}</strong></div>)}
      <div className={s.line}><span>Discount</span><strong>− {money(d.discount)}</strong></div><div className={s.line}><span>Tax</span><strong>{d.taxRate}%</strong></div>
      {d.offer && <p className={s.offer}>{d.offer.label}: was {money(d.offer.originalPrice)}{d.offer.expires && ` · valid until ${d.offer.expires}`}</p>}
      <div className={s.total}><span>Total</span><strong>{money(contractTotal(d))}</strong></div>
      {d.kind==="invoice" && <div className={s.section}><h3>Recorded payments</h3>{d.payments.length?d.payments.map((p,i)=><p key={i}>{p.date}: {money(p.amount)}{p.note?` · ${p.note}`:""}</p>):<p>None recorded.</p>}<p>Balance: {money(contractTotal(d)-paid)}. Records are not payment verification.</p></div>}
      <div className={s.section}><h3>Terms &amp; conditions</h3><p>{d.terms}</p></div><div className={s.section}><h3>Agreement</h3><p>{d.agreement}</p></div>
      <div className={s.signatures}>{([ ["Altraware",record.adminSignature],[d.clientOrganisation,record.clientSignature] ] as const).map(([label,sig])=><div className={s.sig} key={label}><h4>{label.toUpperCase()}</h4>{sig?<><img src={sig.png} alt={`${label} signature`}/><p>{sig.name} · {sig.identity}</p><p>Signed {new Date(sig.signedAt).toLocaleString()} · {sig.method}</p><p>{sig.consent}</p></>:<p>Not signed.</p>}</div>)}</div>
      <p className={s.hash}>Version SHA-256: {record.documentHash} · Created {new Date(record.createdAt).toLocaleString()}</p>
    </article>
    <div className={s.controls}>{!own && <button type="button" onClick={()=>{setError("");setOpen(true);}}>Review &amp; sign this version</button>}<button type="button" onClick={()=>void print()}>Print / Save PDF</button></div>
    {open && <div className={s.overlay} role="dialog" aria-modal="true" aria-label="Sign document"><div><SignaturePad signerName={actor==="client"?d.clientName:""} showSignedState={false} onCancel={()=>{if(!busy)setOpen(false);}} onAccept={result=>{if(!busy)void sign(result);}}/>{busy && <p role="status" style={{color:"white"}}>Saving signature…</p>}{error && <p role="alert" style={{color:"white"}}>{error}</p>}</div></div>}
  </>;
}
