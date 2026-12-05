import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Circle, MessageCircle, ShieldAlert } from "lucide-react";
import { SITE_INFO } from "@/data/altraware";
import { MaskedLineReveal, StaggerGroup, StaggerItem } from "@/components/ui/kinetic-primitives";
import { STAGGER } from "@/lib/motion";
import styles from "./portal.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Client portal · Demo", robots: { index: false, follow: false } };
const stages = [
  { title: "Discovery & scope", detail: "We define the problem, goals and project plan together.", state: "Complete" },
  { title: "Design & prototype", detail: "Review the proposed direction and share feedback.", state: "In review" },
  { title: "Build & test", detail: "The approved experience becomes a working product.", state: "Upcoming" },
  { title: "Launch & handover", detail: "We prepare the launch and hand over the essentials.", state: "Upcoming" },
];
export default function PortalPage() {
  if (process.env.DISABLE_ADMIN_DEMO === "true") notFound();
  const accessHref = "/admin";
  const accessLabel = "Workspace access";
  return <div className={styles.page}>
    <header className={styles.header}><Link href="/#top" className={styles.brand}><span><img src="/altraware-logo.png" width="32" height="23" alt=""/></span>altraware<strong>.</strong></Link><div><span className={styles.demoTag}>DEMO PORTAL</span><Link href={accessHref} className={styles.back}><ArrowLeft size={16}/> {accessLabel}</Link></div></header>
    <main className={styles.main}><div className={styles.notice}><ShieldAlert size={18}/><p><strong>Sample preview only.</strong> This portal is not connected to real projects or accounts. There is no authentication or private data protection.</p></div>
      <div className={styles.hero}><div><p className={styles.kicker}>CLIENT SPACE · SAMPLE PROJECT</p><h1 aria-label="Karibu. Let’s make progress."><MaskedLineReveal onMount lines={["Karibu.", <span key="progress" className={styles.heroAccent}>Let’s make progress.</span>]}/></h1><p>A clearer view of the journey, from the first idea to the final handover.</p></div><div className={styles.heroMark} aria-hidden="true"><svg viewBox="0 0 180 180" fill="none"><circle cx="90" cy="90" r="68"/><circle cx="90" cy="90" r="43"/><path d="M22 90h136M90 22v136M42 42l96 96M138 42L42 138"/><circle cx="90" cy="90" r="6"/></svg></div></div>
      <StaggerGroup className={styles.grid} stagger={STAGGER.base}><StaggerItem><section className={styles.project}><div className={styles.cardTop}><span>01 / PROJECT OVERVIEW</span><span className={styles.status}>IN REVIEW</span></div><h2>Example website project</h2><p>A fictional project used to show how milestones and next steps could appear in a client portal.</p><div className={styles.projectMeta}><div><span>PROJECT TYPE</span><strong>Website</strong></div><div><span>CURRENT PHASE</span><strong>Design & prototype</strong></div><div><span>ACCESS</span><strong>Preview only</strong></div></div></section></StaggerItem>
      <StaggerItem><aside className={styles.support}><span className={styles.kicker}>NEED A HAND?</span><h2>Let’s talk about your project.</h2><p>For a real enquiry, reach our team through the project brief or WhatsApp.</p><Link href="/contact" className={styles.primary}>Start a project <ArrowUpRight size={17}/></Link><a href={SITE_INFO.whatsappUrl} target="_blank" rel="noreferrer" className={styles.secondary}><MessageCircle size={16}/> WhatsApp our team</a></aside></StaggerItem></StaggerGroup>
      <section className={styles.timeline}><div className={styles.timelineHead}><div><p className={styles.kicker}>THE JOURNEY · SAMPLE</p><h2>Every step, in view.</h2></div><Link href="/process">Explore our process <ArrowRight size={16}/></Link></div><StaggerGroup as="ul" className={styles.stageList} stagger={STAGGER.base}>{stages.map((stage,index)=><StaggerItem as="li" className={index === 1 ? styles.activeStage : undefined} key={stage.title}><div className={`${styles.stageIcon} ${index === 0 ? styles.done : ""}`}>{index === 0 ? <Check size={17}/> : <Circle size={13}/>}</div><div><span className={styles.stageNumber}>{String(index+1).padStart(2,"0")} · {stage.state}</span><h3>{stage.title}</h3><p>{stage.detail}</p></div></StaggerItem>)}</StaggerGroup></section>
      <div className={styles.end}><span>ALTRAWARE TECHNOLOGY · DAR ES SALAAM</span><Link href={accessHref}>{accessLabel} <ArrowUpRight size={14}/></Link></div>
    </main></div>;
}
