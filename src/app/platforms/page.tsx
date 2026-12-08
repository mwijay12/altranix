
import { ManagedImage } from "@/components/ManagedMedia";
import { PlatformUnfold, WorkApertureMedia, ScrollSpin } from "@/components/ui/scroll-choreography";
import { pageSeo } from "@/lib/seo";
import Link from "next/link";
import { ArrowDownToLine, ArrowRight, ArrowUpRight, Check, ShieldCheck, Smartphone, WifiOff } from "lucide-react";
import { PROJECTS, SITE_INFO } from "@/data/altraware";
import styles from "./platforms.module.css";
import { ScrollStatement } from "@/components/ScrollStatement";
import { ScrollHeading } from "@/components/ScrollHeading";
import { MaskedLineReveal, HairlineDraw, StaggerGroup, StaggerItem } from "@/components/ui/kinetic-primitives";

export const metadata = pageSeo("/platforms", "Faida POS and CareTrack", "Explore Faida POS and CareTrack, practical retail and care platforms by Altraware Technology.");

export default function PlatformsPage() {
  const faida = PROJECTS.find(project => project.id === "faida-pos");
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroMain}>
            <p className={styles.eyebrow}><span>01 / PLATFORMS</span> BUILT FOR REAL WORK</p>
            <h1><MaskedLineReveal onMount stagger={0.07} lines={["Good tools make", <em key="more">room for more.</em>]} /></h1>
            <StaggerGroup delay={0.1}><StaggerItem distance={12}><p className={styles.intro}>From a busy shop counter to a care centre, our platforms help people spend less time on paperwork and more time on what matters.</p>
            <a className={styles.heroLink} href="#platforms">Explore the platforms <ArrowRight size={18}/></a>
            <nav className={styles.quickNav} aria-label="Jump to a platform"><a href="#faida">01 / Faida POS <ArrowRight size={15}/></a><a href="#caretrack">02 / CareTrack <ArrowRight size={15}/></a></nav></StaggerItem></StaggerGroup>
          </div>
          <div className={styles.heroAside}><span>ALTRAWARE TECHNOLOGY</span><p>Thoughtfully built<br/>in Dar es Salaam.</p><span>SOFTWARE FOR EVERYDAY LIFE ↗</span></div>
        </div>
        <div className={styles.heroFoot}><span>OUR PLATFORMS</span><span>FAIDA POS &nbsp; / &nbsp; CARETRACK</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>
      <section id="platforms" className={styles.platforms}>
        <div className={styles.sectionIntro}><div><p className={styles.eyebrow}>THE COLLECTION / 02</p><ScrollHeading first="Made to be" accent="useful." /></div><p>Two different places of work. One shared idea: technology should make the everyday simpler.</p></div>
        <HairlineDraw />
        <article id="faida" className={styles.product}>
          <PlatformUnfold className={`${styles.visual} ${styles.faidaVisual}`}><span className={styles.visualTop}>ALTRAWARE / 01 <span>RETAIL</span></span><div className={styles.screenFrame}><WorkApertureMedia className={styles.screenImage}>{faida && <ManagedImage placementId="project-faida-pos" src={faida.image} alt="Preview of the Faida POS website" loading="lazy" decoding="async"/>}</WorkApertureMedia></div><div className={styles.visualBottom}><span>FAIDA POS</span><span>MADE FOR THE<br/>EVERYDAY SALE</span></div></PlatformUnfold>
          <div className={styles.productCopy}><div><p className={styles.productNumber}>01 / RETAIL OPERATIONS</p><h3><MaskedLineReveal lines={[<>Faida POS<span>.</span></>]} /></h3><p className={styles.productLead}>A better day at the counter.</p><p className={styles.description}>Keep sales and day-to-day shop operations together in a system designed for the way businesses work here.</p><StaggerGroup as="ul"><StaggerItem as="li"><Check size={16}/> Sales and checkout in one place</StaggerItem><StaggerItem as="li"><Check size={16}/> Designed with local payment workflows in mind</StaggerItem><StaggerItem as="li"><Check size={16}/> Built for unreliable connectivity</StaggerItem></StaggerGroup></div><div className={styles.actions}><a className={styles.primary} href={SITE_INFO.faidaLiveUrl} target="_blank" rel="noreferrer">Open Faida web app <ArrowUpRight size={17}/></a><a className={styles.secondary} href={SITE_INFO.faidaApkUrl}>Download Android APK <ArrowDownToLine size={17}/></a></div><p className={styles.actionNote}>Android download: install only if you trust the source and your device permits APK installation.</p></div>
        </article>
        <HairlineDraw />
        <article id="caretrack" className={`${styles.product} ${styles.careProduct}`}>
          <PlatformUnfold className={`${styles.visual} ${styles.careVisual}`}><span className={styles.visualTop}>ALTRAWARE / 02 <span>CARE</span></span><ScrollSpin className={styles.orbit}><div className={styles.careMark}><span>✳</span></div></ScrollSpin><div className={styles.visualBottom}><span>CARETRACK</span><span>MORE TIME<br/>FOR CARE</span></div></PlatformUnfold>
          <div className={styles.productCopy}><div><p className={styles.productNumber}>02 / CARE CENTRES</p><h3><MaskedLineReveal lines={[<>CareTrack<span>.</span></>]} /></h3><p className={styles.productLead}>More time for the people in your care.</p><p className={styles.description}>A clearer way for care centres to keep track of attendance, daily records and communication with guardians.</p><StaggerGroup as="ul"><StaggerItem as="li"><Check size={16}/> Attendance and daily records</StaggerItem><StaggerItem as="li"><Check size={16}/> Guardian communication</StaggerItem><StaggerItem as="li"><Check size={16}/> A shared view for your team</StaggerItem></StaggerGroup></div><div className={styles.actions}><a className={styles.primary} href={SITE_INFO.caretrackLiveUrl} target="_blank" rel="noreferrer">View CareTrack <ArrowUpRight size={17}/></a><Link className={styles.secondary} href="/contact?package=caretrack">Ask us about CareTrack <ArrowRight size={17}/></Link></div></div>
        </article>
      </section>
      <ScrollStatement eyebrow="SOFTWARE FOR EVERYDAY LIFE" number="04" lines={["Less paperwork.", "More possibility.", "Better days."]} description="Tools shaped around the everyday work of shops and care centres, not the other way around." />
      <section className={styles.principles} aria-labelledby="platform-principles">
        <div className={styles.principleIntro}><p className={styles.eyebrow}>BUILT WITH PURPOSE</p><h2 id="platform-principles"><MaskedLineReveal lines={["Useful where it matters."]}/></h2><p>Every team works differently. We discuss the right setup and support for your organisation.</p></div>
        <StaggerGroup className={styles.principleGrid}>
          <StaggerItem><HairlineDraw style={{background: "#ffffff36"}}/><article><Smartphone size={25} aria-hidden="true"/><h3>Made for people</h3><p>Interfaces designed for the devices and routines your team uses.</p></article></StaggerItem>
          <StaggerItem><HairlineDraw style={{background: "#ffffff36"}}/><article><WifiOff size={25} aria-hidden="true"/><h3>Connectivity in mind</h3><p>We consider network conditions when discussing how a system will work.</p></article></StaggerItem>
          <StaggerItem><HairlineDraw style={{background: "#ffffff36"}}/><article><ShieldCheck size={25} aria-hidden="true"/><h3>Care with information</h3><p>We discuss access and data needs as part of each implementation.</p></article></StaggerItem>
        </StaggerGroup>
      </section>
      <section className={styles.closing}><div><p className={styles.eyebrow}>LET’S TALK / TUONGEE</p><h2><MaskedLineReveal lines={["Need something different?"]}/></h2><p>Tell us how your organisation works. We’ll help you find the right approach.</p></div><Link href="/contact">Start a conversation <ArrowRight size={18}/></Link></section>
    </div>
  );
}
