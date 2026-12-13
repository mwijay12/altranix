"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { BookmarkCheck, Check, Eraser, ImageUp, PenLine, Type, Undo2, X } from "lucide-react";
import { SIGNATURE_CONSENT } from "@/lib/contracts/model";
import styles from "./signature-pad.module.css";

export type SignatureMethod = "draw" | "type" | "upload" | "saved";
export interface SignatureResult { method: SignatureMethod; png: string; svg?: string; name?: string; color: string; signedAt: Date }
export interface SavedSignature { id: string; png: string; svg?: string; label?: string; name?: string }
export interface Typeface { name: string; family: string }
export interface Ink { name: string; value: string }
export interface SignaturePadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  language?: "en" | "sw"; title?: string; signerName?: string; consent?: string; defaultMethod?: SignatureMethod; typefaces?: Typeface[]; inks?: Ink[]; saved?: SavedSignature[];
  onSaveSignature?: (signature: SavedSignature) => void; onDeleteSignature?: (id:string) => void; loadFonts?: boolean;
  onAccept?: (result:SignatureResult) => void; onCancel?: () => void; showSignedState?: boolean;
}
type Point = {x:number;y:number;pressure:number};
type Stroke = {points:Point[];color:string};
const inksDefault:Ink[]=[{name:"Black",value:"#171717"},{name:"Blue",value:"#1d4ed8"},{name:"Red",value:"#b91c1c"}];
const facesDefault:Typeface[]=[{name:"Script",family:"cursive"},{name:"Serif",family:"serif"}];
const tabs: {id:SignatureMethod;label:string;icon:typeof PenLine}[]=[{id:"draw",label:"Draw",icon:PenLine},{id:"type",label:"Type",icon:Type},{id:"upload",label:"Upload",icon:ImageUp},{id:"saved",label:"Saved",icon:BookmarkCheck}];
function paint(canvas:HTMLCanvasElement, strokes:Stroke[]) {
  const ctx=canvas.getContext("2d");if(!ctx)return;ctx.clearRect(0,0,canvas.width,canvas.height);
  for(const stroke of strokes){ctx.fillStyle=stroke.color;ctx.strokeStyle=stroke.color;ctx.lineCap="round";ctx.lineJoin="round";
    const points=stroke.points;
    if(points.length===1){ctx.beginPath();ctx.arc(points[0].x,points[0].y,3,0,2*Math.PI);ctx.fill();continue;}
    for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];ctx.lineWidth=2+5*b.pressure;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
  }
}
async function imageToPng(file:File):Promise<string>{
  if(!["image/png","image/jpeg"].includes(file.type) || file.size>4*1024*1024) throw new Error("Choose a PNG or JPG under 4 MB.");
  const bitmap=await createImageBitmap(file);try{
    if(bitmap.width*bitmap.height>25_000_000) throw new Error("Image is too large.");
    const scale=Math.min(1,800/bitmap.width,240/bitmap.height), canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Image processing unavailable.");ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const png=canvas.toDataURL("image/png");if(png.length>120000)throw new Error("Signature image is too detailed. Use a smaller image.");return png;
  }finally{bitmap.close();}
}
export const SignaturePad=React.forwardRef<HTMLDivElement,SignaturePadProps>(function SignaturePad({language="en",title,signerName="",consent=SIGNATURE_CONSENT,defaultMethod="draw",typefaces=facesDefault,inks=inksDefault,saved=[],onSaveSignature,onDeleteSignature,onAccept,onCancel,className, ...props},ref){
  const sw=language === "sw";
  const reduced=useReducedMotion();const [method,setMethod]=React.useState<SignatureMethod>(defaultMethod),[color,setColor]=React.useState(inks[0]?.value||"#171717");
  const [name,setName]=React.useState(signerName),[face,setFace]=React.useState(typefaces[0]?.family||"cursive"),[strokes,setStrokes]=React.useState<Stroke[]>([]);
  const [image,setImage]=React.useState<string|null>(null),[library,setLibrary]=React.useState<SavedSignature[]>(saved),[selected,setSelected]=React.useState<string|null>(null),[agree,setAgree]=React.useState(false),[error,setError]=React.useState("");
  const canvas=React.useRef<HTMLCanvasElement>(null),live=React.useRef<Stroke|null>(null); React.useEffect(()=>{if(canvas.current)paint(canvas.current,strokes);},[strokes]);
  const point=(event:React.PointerEvent<HTMLCanvasElement>):Point=>{const r=event.currentTarget.getBoundingClientRect();return {x:Math.max(0,Math.min(800,(event.clientX-r.left)*800/r.width)),y:Math.max(0,Math.min(240,(event.clientY-r.top)*240/r.height)),pressure:event.pointerType==="pen" && event.pressure>0 ? event.pressure : .6};};
  const end=()=>{if(live.current){const done=live.current;live.current=null;setStrokes(previous=>[...previous,done]);}};
  const compose=():SignatureResult|null=>{
    let png:string|undefined; let signatureName:string|undefined;
    if(method==="draw" && strokes.length){const out=document.createElement("canvas");out.width=800;out.height=240;paint(out,strokes);png=out.toDataURL("image/png");}
    if(method==="type" && name.trim()){const out=document.createElement("canvas");out.width=800;out.height=240;const ctx=out.getContext("2d");if(!ctx)return null;let size=80;ctx.font=`${size}px ${face}`;while(ctx.measureText(name.trim()).width>740 && size>20){size-=2;ctx.font=`${size}px ${face}`;}ctx.fillStyle=color;ctx.textBaseline="middle";ctx.fillText(name.trim(),30,120);png=out.toDataURL("image/png");signatureName=name.trim();}
    if(method==="upload")png=image||undefined;
    if(method==="saved"){const item=library.find(s=>s.id===selected);png=item?.png;}
    if(!png || png.length>120000){setError("Signature is empty or too large. Please try again.");return null;}
    return {method,png,name:signatureName || name.trim() || undefined,color,signedAt:new Date()};
  };
  const keep=()=>{const result=compose();if(!result)return;const entry={id:crypto.randomUUID(),png:result.png,name:result.name,label:"Saved for this session"};setLibrary(list=>[entry,...list].slice(0,8));setSelected(entry.id);onSaveSignature?.(entry);};
  return <div ref={ref} className={`${styles.pad} ${className||""}`} {...props}>
    <div className={styles.heading}><h2>{title ?? (sw ? "Sahihi" : "Signature")}</h2>{onCancel && <button type="button" onClick={onCancel} aria-label={sw ? "Funga sehemu ya sahihi" : "Close signature panel"}><X size={17}/></button>}</div>
    <div className={styles.tabs} role="tablist" aria-label={sw ? "Njia ya kusaini" : "Signature method"}>{tabs.map(tab=><button type="button" role="tab" aria-selected={method===tab.id} key={tab.id} onClick={()=>{setMethod(tab.id);setError("");}}><tab.icon size={15}/><span>{sw ? ({draw:"Chora",type:"Andika",upload:"Pakia",saved:"Zilizohifadhiwa"} as const)[tab.id] : tab.label}</span></button>)}</div>
    <label className={styles.name}>{sw ? "Jina kamili" : "Full name"}<input value={name} maxLength={120} onChange={e=>setName(e.target.value)} placeholder={sw ? "Jina lako kamili" : "Your full name"} autoComplete="name"/></label>
    <div className={styles.tools}>{method==="draw" && <><button type="button" onClick={()=>setStrokes(x=>x.slice(0,-1))} disabled={!strokes.length}><Undo2 size={15}/> {sw ? "Tendua" : "Undo"}</button><button type="button" onClick={()=>setStrokes([])} disabled={!strokes.length}><Eraser size={15}/> {sw ? "Futa" : "Clear"}</button></>}{method==="type" && <label>{sw ? "Muundo" : "Style"} <select value={face} onChange={e=>setFace(e.target.value)}>{typefaces.map(f=><option value={f.family} key={f.name}>{f.name}</option>)}</select></label>}{(method==="draw"||method==="type") && <div className={styles.colors} role="radiogroup" aria-label={sw ? "Rangi ya wino" : "Ink color"}>{inks.map(ink=><button key={ink.value} type="button" role="radio" aria-label={ink.name} aria-checked={color===ink.value} style={{background:ink.value}} onClick={()=>setColor(ink.value)} />)}</div>}</div>
    <div className={styles.board}>
      {method==="draw" && <><canvas ref={canvas} width={800} height={240} aria-label={sw ? "Chora sahihi yako" : "Draw your signature"} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);live.current={points:[point(e)],color};paint(e.currentTarget,[...strokes,live.current]);}} onPointerMove={e=>{if(!live.current)return;live.current.points.push(point(e));paint(e.currentTarget,[...strokes,live.current]);}} onPointerUp={end} onPointerCancel={end}/>{!strokes.length && <span>{sw ? "Chora sahihi yako juu ya mstari" : "Draw your signature above the line"}</span>}</>}
      {method==="type" && <div className={styles.typePreview} style={{fontFamily:face,color}}>{name || (sw ? "Andika jina lako hapo juu" : "Type your name above")}</div>}
      {method==="upload" && <div className={styles.upload}>{image && <img src={image} alt={sw ? "Muonekano wa sahihi" : "Signature preview"}/>}<label><ImageUp size={16}/> {sw ? "Chagua PNG au JPG" : "Choose PNG or JPG"}<input type="file" accept="image/png,image/jpeg" onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void imageToPng(file).then(setImage).catch(err=>setError(err.message));}}/></label>{image && <button type="button" onClick={()=>setImage(null)}>{sw ? "Ondoa" : "Remove"}</button>}</div>}
      {method==="saved" && <div className={styles.saved}>{library.length?library.map(sig=><div key={sig.id}><button type="button" aria-pressed={sig.id===selected} onClick={()=>setSelected(sig.id)}><img src={sig.png} alt={sig.label||"Saved signature"}/></button><button type="button" onClick={()=>{setLibrary(items=>items.filter(x=>x.id!==sig.id));onDeleteSignature?.(sig.id);}}>{sw ? "Ondoa" : "Remove"}</button></div>):<p>{sw ? "Hakuna sahihi zilizohifadhiwa. Sahihi hizi huhifadhiwa kwa kikao hiki tu isipokuwa hifadhi salama imeunganishwa." : "No saved signatures. Saved marks are only kept for this session unless a secure store is connected."}</p>}</div>}
    </div>
    <label className={styles.consent}><input type="checkbox" checked={agree} onChange={e=>setAgree(e.target.checked)}/> <span>{consent}</span></label>
    {error && <p className={styles.error} role="alert">{error}</p>}
    <div className={styles.actions}>{method!=="saved" && <button type="button" onClick={keep}><BookmarkCheck size={15}/> {sw ? "Hifadhi kwa kikao hiki" : "Keep for session"}</button>}<span/><button type="button" onClick={onCancel}>{sw ? "Ghairi" : "Cancel"}</button><motion.button type="button" whileTap={reduced?undefined:{scale:.98}} disabled={!agree || !name.trim()} className={styles.submit} onClick={()=>{setError("");const result=compose();if(result)onAccept?.(result);}}><Check size={15}/> {sw ? "Kubali na usaini" : "Accept and sign"}</motion.button></div>
  </div>;
});
export default SignaturePad;
export {SignaturePad as Component};
