"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, Bookmark, Check, ChevronLeft, CircleHelp, Grid2X2, Home, Mail, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { DURATION, EASE_OUT } from "@/lib/motion";
import styles from "./preview.module.css";

type Screen = "Home" | "Services" | "Work" | "Contact";
const services = [
  { n:"01", title:"Websites", price:"From TSh 350,000", detail:"Mobile-first websites that help people find you and get in touch." },
  { n:"02", title:"Apps", price:"From TSh 800,000", detail:"Web and mobile apps shaped around the way your team works." },
  { n:"03", title:"Business systems", price:"From TSh 1,200,000", detail:"Practical systems for day-to-day operations, from retail to care." },
];
const projects = [
  { title:"Faida POS", type:"RETAIL · BUSINESS SYSTEM", description:"Sales, stock and receipts for everyday retail operations.", image:"https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497492/faidahq.png", url:"https://faida-hq.vercel.app/" },
  { title:"UAUT Connect", type:"EDUCATION · WEB PORTAL", description:"A campus and admissions portal for the United African University of Tanzania.", image:"https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497518/uautconnect.png", url:"https://www.uautconnect.com/" },
  { title:"AYMI Africa Hub", type:"NON-PROFIT · 2026", description:"A hub for a pan-African youth movement, its programmes and membership.", image:"https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497521/aymi.png", url:"https://www.aymiafrica.org/" },
  { title:"CareTrack", type:"CARE · BUSINESS SYSTEM", description:"A platform for care teams to keep everyday records together.", image:"https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791639277/Screenshot_2026-10-03_130847.png", url:"https://caretrack-six.vercel.app/dashboard" },
];
export function AppPreview() {
  const [screen,setScreen] = useState<Screen>("Home");
  const [saved,setSaved] = useState<string[]>([]);
  const [chat,setChat] = useState(false);
  const [query,setQuery] = useState("");
  const [sending,setSending] = useState(false);
  const [messages,setMessages] = useState<Array<{ who:"you"|"assistant"; text:string; page?:Screen }>>([{ who:"assistant",text:"Habari! Ask me about our services, projects or starting prices. How can I help?" }]);
  const [name,setName] = useState(""); const [brief,setBrief] = useState(""); const [type,setType] = useState("Websites");
  const reduced = useReducedMotion();
  const go = (next:Screen) => { setScreen(next); setChat(false); };
  const send = async (e:FormEvent) => {
    e.preventDefault(); const text=query.trim(); if(!text || sending)return;
    const next = [...messages.slice(1), {who:"you" as const, text}];
    setMessages(current=>[...current,{who:"you",text}]); setQuery(""); setSending(true);
    try {
      const response = await fetch("/api/ai/public-chat", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({messages:next.slice(-10).map(m=>({role:m.who === "you" ? "user" : "assistant", content:m.text}))}), signal:AbortSignal.timeout(30000) });
      const data = await response.json() as {ok?:boolean; content?:string; error?:string};
      if(!response.ok || !data.ok || !data.content) throw new Error(data.error || "AI is unavailable. Please try again later.");
      setMessages(current=>[...current,{who:"assistant",text:data.content!}]);
    } catch(err) { setMessages(current=>[...current,{who:"assistant",text:err instanceof Error ? err.message : "AI is unavailable. Please try again later."}]); }
    finally { setSending(false); }
  };
  const whatsapp = () => { if(!brief.trim()) return; const text=`Habari Altraware!${name.trim() ? ` My name is ${name.trim()}.` : ""}\nProject: ${type}\nBrief: ${brief.trim()}`; window.open(`https://wa.me/255792867427?text=${encodeURIComponent(text)}`,"_blank","noopener,noreferrer"); };
  return <main className={styles.page}>
    <div className={styles.intro}><p>ALTRAWARE · APP CONCEPT</p><h1>Your studio,<br/><em>in your pocket.</em></h1><p>Explore the new studio app experience and try the navigation. This is a browser preview, not an installed app.</p><div className={styles.notice}><CircleHelp size={17}/><span>Preview only · not the installed app. AI requires a configured service.</span></div><Link href="/">← Back to website</Link></div>
    <div className={styles.phone} aria-label="Interactive mobile app preview"><div className={styles.phoneTop}><span>9:41</span><div className={styles.island}/><span>● ▰</span></div><div className={styles.appBar}><div className={styles.brand}><img src="/altraware-logo.png" width="38" height="30" alt=""/><strong>altraware<span>.</span></strong></div><button className={styles.askIcon} type="button" onClick={()=>setChat(true)} aria-label="Open AI assistant"><Sparkles size={19}/></button></div>
    <div className={styles.screen} key={screen}>
      {screen === "Home" && <><div className={styles.welcome}><span>HABARI, WELCOME TO</span><h2>Your ideas,<br/>beautifully built.</h2></div><section className={styles.newHero}><div><span>THE STUDIO</span><h2>Built around<br/>real life.</h2><p>Thoughtful digital tools for everyday life.</p><button onClick={()=>go("Contact")}>Start a project ↗</button></div><Image src="/images/app-studio-3d.webp" width={750} height={750} alt=""/></section><div className={styles.exploreHead}><h2>Explore the studio</h2><button onClick={()=>go("Services")}>See all ↗</button></div><div className={styles.exploreCards}><button className={styles.serviceTile} onClick={()=>go("Services")}><Grid2X2/><small>WHAT WE DO</small><strong>Services &amp; ideas</strong><span>Find the right tool.</span></button><div><button className={styles.aiTile} onClick={()=>setChat(true)}><Sparkles/><small>YOUR GUIDE</small><strong>Ask AI</strong><span>Let’s talk ideas.</span></button><button className={styles.workTile} onClick={()=>go("Work")}><ArrowUpRight/><small>MADE WITH CARE</small><strong>Our work</strong><span>Explore projects.</span></button></div></div></>}
      {screen === "Services" && <><div className={styles.sectionTitle}><span>SERVICES & STARTING PRICES</span><h2>The right tool for your work.</h2><p>Starting prices are indicative; scope and final pricing are agreed in writing.</p></div>{services.map(item=><article key={item.n} className={styles.serviceCard}><div><span>{item.n}</span><strong>{item.price}</strong></div><h3>{item.title}</h3><p>{item.detail}</p><button onClick={()=>go("Contact")}>Let’s talk <ArrowUpRight size={15}/></button></article>)}</>}
      {screen === "Work" && <><div className={styles.sectionTitle}><span>SELECTED WORK</span><h2>Made for real people.</h2><p>A few of the projects and platforms we’ve worked on.</p></div>{projects.map(item=><article className={styles.project} key={item.title}><div className={styles.projectImage}><img src={item.image} alt={`${item.title} preview`} loading="lazy"/><button aria-label={`${saved.includes(item.title)?"Remove":"Save"} ${item.title}`} onClick={()=>setSaved(current=>current.includes(item.title)?current.filter(x=>x!==item.title):[...current,item.title])}><Bookmark size={17} fill={saved.includes(item.title)?"currentColor":"none"}/></button></div><div><span>{item.type}</span><h3>{item.title}</h3><p>{item.description}</p><a href={item.url} target="_blank" rel="noreferrer">View project <ArrowUpRight size={15}/></a></div></article>)}</>}
      {screen === "Contact" && <><div className={styles.sectionTitle}><span>LET’S TALK</span><h2>Have something in mind?</h2><p>Tell us a little about your project. Your brief stays here until you choose to open WhatsApp.</p></div><div className={styles.contact}><label>Your name <input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label><label>What are you building?<select value={type} onChange={e=>setType(e.target.value)}>{services.map(s=><option key={s.title}>{s.title}</option>)}</select></label><label>Your project<textarea rows={5} value={brief} onChange={e=>setBrief(e.target.value)} placeholder="Tell us a little about your idea"/></label><button onClick={whatsapp} disabled={!brief.trim()}>Prepare WhatsApp message <ArrowUpRight size={16}/></button><a href="mailto:altrawaretechnology@gmail.com"><Mail size={16}/> Email our team</a></div></>}
    </div>
    {chat && <motion.div className={styles.chat} initial={reduced ? false : {opacity:0,y:18}} animate={{opacity:1,y:0}} transition={reduced ? {duration:0} : {duration:DURATION.ui,ease:EASE_OUT}}><div className={styles.chatHead}><div><span><Sparkles size={16}/></span><div><strong>Altraware AI</strong><small>STUDIO GUIDE · EN / SW</small></div></div><button onClick={()=>setChat(false)} aria-label="Close assistant"><X size={19}/></button></div><div className={styles.chatBody} aria-live="polite">{messages.map((msg,i)=><div className={msg.who === "you" ? styles.userMessage : styles.botMessage} key={i}><p>{msg.text}</p>{msg.page && <button onClick={()=>go(msg.page!)}>Open {msg.page} <ArrowRight size={14}/></button>}</div>)}</div><div className={styles.suggestions}><button onClick={()=>setQuery("What are your prices?")}>Prices</button><button onClick={()=>setQuery("How can I contact you?")}>Contact</button></div><p className={styles.chatPrivacy}>Messages are sent to an AI provider. Don’t share sensitive information.</p><form onSubmit={send} className={styles.chatForm}><input aria-label="Ask the AI assistant" placeholder="Ask a question…" value={query} onChange={e=>setQuery(e.target.value)}/><button type="submit" disabled={sending || !query.trim()} aria-label="Send question"><Send size={17}/></button></form></motion.div>}
    <nav className={styles.nav} aria-label="App navigation">{([ ["Home",Home], ["Services",Grid2X2], ["Work",Bookmark], ["Contact",MessageCircle] ] as const).map(([label,Icon])=><button key={label} onClick={()=>go(label)} aria-current={screen===label ? "page" : undefined}><Icon size={19}/><span>{label}</span></button>)}<button onClick={()=>setChat(true)}><Sparkles size={19}/><span>AI chat</span></button></nav></div>
    <p className={styles.caption}><Check size={15}/> Interactive frontend preview · <ChevronLeft size={14}/> Flutter source in <code>flutter_app/</code></p>
  </main>;
}
