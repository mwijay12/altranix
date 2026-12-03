import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS } from "@/data/altraware";
import styles from "./AboutIrisShowcase.module.css";

/** A lightweight, readable story panel instead of a pinned full-screen scroll. */
export function AboutIrisShowcase() {
  const faida = PROJECTS.find(project => project.id === "faida-pos");
  if (!faida) return null;
  return <section className={styles.story} aria-labelledby="roots-story-heading">
    <div className={styles.inner}>
      <div className={styles.copy}>
        <p className={styles.eyebrow}>ROOTED HERE · BUILT FOR EVERYDAY WORK</p>
        <h2 id="roots-story-heading">Mizizi ya nyumbani.<br/><span>Ufundi wa dunia.</span></h2>
        <p>From retail operations to education and care, we shape software around the people using it and the connections they rely on.</p>
        <div className={styles.links}><Link href="/impact">Explore our work <ArrowUpRight size={16}/></Link><Link href="/platforms">See our platforms <ArrowUpRight size={16}/></Link></div>
      </div>
      <figure className={styles.visual}>
        <div className={styles.imageFrame}><img src={faida.image} alt="Preview of the Faida POS website" loading="lazy" decoding="async"/></div>
        <figcaption><span>01 / BUILT IN DAR ES SALAAM</span><strong>Faida POS</strong><span>Retail tools for everyday work ↗</span></figcaption>
      </figure>
    </div>
  </section>;
}
