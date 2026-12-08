
import { ManagedImage } from "@/components/ManagedMedia";
import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS } from "@/data/altraware";
import { EditorialFrame, HairlineDraw, MaskedLineReveal, StaggerGroup, StaggerItem } from "@/components/ui/kinetic-primitives";
import { STAGGER } from "@/lib/motion";
import styles from "./AboutIrisShowcase.module.css";

/** A lightweight, readable story panel instead of a pinned full-screen scroll. */
export function AboutIrisShowcase() {
  const faida = PROJECTS.find(project => project.id === "faida-pos");
  if (!faida) return null;
  return <section className={styles.story} aria-labelledby="roots-story-heading">
    <div className={styles.inner}>
      <StaggerGroup className={styles.copy} stagger={STAGGER.base}>
        <StaggerItem><p className={styles.eyebrow}>A CLOSER LOOK · RETAIL</p></StaggerItem>
        <StaggerItem><h2 id="roots-story-heading" aria-label="A better day at the counter."><MaskedLineReveal lines={["A better day", <span key="counter" className={styles.accent}>at the counter.</span>]}/></h2></StaggerItem>
        <StaggerItem><p className={styles.description}>Faida POS brings sales, stock and receipts together in a practical tool for retail teams.</p></StaggerItem>
        <StaggerItem><div className={styles.links}><Link href="/platforms#faida">Explore Faida POS <ArrowUpRight size={16}/></Link><a href={faida.liveUrl} target="_blank" rel="noreferrer">Visit the live site <ArrowUpRight size={16}/></a></div></StaggerItem>
      </StaggerGroup>
      <figure className={styles.visual}>
        <EditorialFrame className={styles.imageFrame} parallax><ManagedImage placementId="project-faida-pos" src={faida.image} alt="Preview of the Faida POS website" loading="lazy" decoding="async"/></EditorialFrame>
        <HairlineDraw className={styles.captionRule} style={{ background: "rgba(255,255,255,0.22)" }} />
        <figcaption><span>01 / BUILT IN DAR ES SALAAM</span><strong>Faida POS</strong><span>Retail tools for everyday work ↗</span></figcaption>
      </figure>
    </div>
  </section>;
}
