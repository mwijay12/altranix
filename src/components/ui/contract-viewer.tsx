"use client";
import { useRef, useState } from "react";
import { SignaturePad, type SignatureResult } from "./signature-pad";
import { type ContractRecord, contractTotal, signatureConsent } from "@/lib/contracts/model";
import { money } from "./admin-data";
import { documentCopy } from "@/lib/document-language";
import { SITE_URL } from "@/lib/seo";
import s from "./contract-viewer.module.css";

export function ContractViewer({record,actor,onSign}:{record:ContractRecord;actor:"admin"|"client";onSign:(signature:SignatureResult)=>Promise<void>}){
  const cardRef=useRef<HTMLElement>(null), signing=useRef(false);
  const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const d=record.snapshot, own=actor==="admin"?record.adminSignature:record.clientSignature;
  const lang=d.language ?? "en", copy=documentCopy[lang];
  const paid=d.payments.reduce((sum,p)=>sum+p.amount,0);
  const print=async()=>{
    if (!cardRef.current) return;
    setError("");
    const wrapper=document.createElement("div");wrapper.className="contract-print-container";
    wrapper.appendChild(cardRef.current.cloneNode(true));document.body.appendChild(wrapper);document.body.classList.add("contract-printing");
    const cleanup=()=>{wrapper.remove();document.body.classList.remove("contract-printing");window.removeEventListener("afterprint",cleanup);};
    window.addEventListener("afterprint",cleanup);
    try { await Promise.all(Array.from(wrapper.querySelectorAll("img")).map(img=>img.decode())); window.print(); }
    catch { cleanup(); setError(lang === "sw" ? "Picha haikuweza kupakiwa kwa uchapishaji. Jaribu tena." : "An image could not be loaded for printing. Please try again."); }
  };
  const sign=async(result:SignatureResult)=>{if(signing.current)return;signing.current=true;setBusy(true);setError("");try{await onSign(result);setOpen(false);}catch(e){setError(e instanceof Error?e.message:"Could not save signature.");}finally{signing.current=false;setBusy(false);}};
  return <>
    <article ref={cardRef} className={s.card} lang={lang}>
      <div className={s.top}><div className={s.brand}><img src="/altraware-logo.png" alt="Altraware logo"/><b>altraware.</b></div>{d.clientLogo && <img className={s.clientLogo} src={d.clientLogo} alt={`${d.clientOrganisation} logo`}/>}</div>
      <p className={s.kicker}>ALTRAWARE × {d.clientOrganisation.toUpperCase()}</p><h2>{d.kind === "invoice"?copy.invoice:copy.quotation} {copy.andAgreement}</h2>
      <div className={s.meta}><div><small>{copy.preparedFor}</small><p><strong>{d.clientOrganisation}</strong><br/>{d.clientName}<br/>{d.clientEmail}</p></div><div><small>{copy.details}</small><p>{d.number}<br/>{d.date}{d.dueDate && <><br/>{copy.due}: {d.dueDate}</>}</p></div></div>
      <p className={s.kicker}>{copy.project}</p><h3>{d.project}</h3>
      {d.items.map((item,i)=><div key={i} className={s.line}><span>{item.description}<br/><small>{item.quantity} × {money(item.unitPrice)}</small></span><strong>{money(Math.round(item.quantity*item.unitPrice))}</strong></div>)}
      <div className={s.line}><span>{copy.discount}</span><strong>− {money(d.discount)}</strong></div><div className={s.line}><span>{copy.tax}</span><strong>{d.taxRate}%</strong></div>
      {d.offer && <p className={s.offer}>{d.offer.label}: {copy.was} {money(d.offer.originalPrice)}{d.offer.expires && ` · ${copy.until} ${d.offer.expires}`}</p>}
      <div className={s.total}><span>{copy.total}</span><strong>{money(contractTotal(d))}</strong></div>
      {d.kind==="invoice" && <div className={s.section}><h3>{copy.paid}</h3>{d.payments.length?d.payments.map((p,i)=><p key={i}>{p.date}: {money(p.amount)}{p.note?` · ${p.note}`:""}</p>):<p>{copy.none}</p>}<p>{copy.balance}: {money(contractTotal(d)-paid)}. {copy.paymentDisclaimer}</p></div>}
      <div className={s.section}><h3>{copy.terms}</h3><p>{d.terms}</p></div><div className={s.section}><h3>{copy.agreement}</h3><p>{d.agreement}</p></div>
      <p className={s.kicker}>{copy.signatures}</p><div className={s.signatures}>{([ ["Altraware",record.adminSignature],[d.clientOrganisation,record.clientSignature] ] as const).map(([label,sig])=><div className={s.sig} key={label}><h4>{label.toUpperCase()}</h4>{sig?<><img src={sig.png} alt={`${label} signature`}/><p>{sig.name} · {sig.identity}</p><p>{copy.signed} {new Date(sig.signedAt).toLocaleString(lang === "sw" ? "sw-TZ" : "en-TZ")} · {lang === "sw" ? ({draw:"Imechorwa",type:"Imeandikwa",upload:"Imepakiwa",saved:"Imehifadhiwa"} as const)[sig.method] : sig.method}</p><p>{sig.consent}</p></>:<p>{copy.notSigned}</p>}</div>)}</div>
      <p className={s.hash}>{copy.policies}: {SITE_URL}/terms · {SITE_URL}/privacy</p><p className={s.hash}>{copy.version} SHA-256: {record.documentHash} · {copy.created} {new Date(record.createdAt).toLocaleString(lang === "sw" ? "sw-TZ" : "en-TZ")}</p>
    </article>
    {error && !open && <p className={s.error} role="alert">{error}</p>}
    <div className={s.controls}>{!own && <button type="button" onClick={()=>{setError("");setOpen(true);}}>{lang === "sw" ? "Kagua na usaini toleo hili" : "Review & sign this version"}</button>}<button type="button" onClick={()=>void print()}>{lang === "sw" ? "Chapisha / Hifadhi PDF" : "Print / Save PDF"}</button></div>
    {open && <div className={s.overlay} lang={lang} role="dialog" aria-modal="true" aria-label={lang === "sw" ? "Saini hati" : "Sign document"}><div><SignaturePad language={lang} consent={signatureConsent(d.language)} signerName={actor==="client"?d.clientName:""} showSignedState={false} onCancel={()=>{if(!busy)setOpen(false);}} onAccept={result=>{if(!busy)void sign(result);}}/>{busy && <p role="status" style={{color:"white"}}>{lang === "sw" ? "Inahifadhi sahihi…" : "Saving signature…"}</p>}{error && <p role="alert" style={{color:"white"}}>{error}</p>}</div></div>}
  </>;
}
