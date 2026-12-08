"use client";

import { ManagedImage, useMediaUrl } from "@/components/ManagedMedia";

import React, { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { SPRING_SOFT } from "@/lib/motion";
import { VerticalCutReveal } from "./vertical-cut-reveal";
import styles from "./wild-hunt-footer.module.css";

export interface WildHuntImage { src: string; alt?: string; position?: string; cutout?: string }
export interface FooterLink { label: string; href: string; external?: boolean }
export interface FooterColumn { title: string; links: FooterLink[] }
export type WildHuntPreset = "vermilion" | "ink" | "cobalt" | "bone";
export interface WildHuntFooterProps {
  wordmark?: string;
  image?: WildHuntImage;
  tagline?: string;
  sideNote?: string;
  columns: FooterColumn[];
  colophon?: string;
  legal?: string;
  backToTop?: boolean;
  preset?: WildHuntPreset;
  palette?: { background?: string; ink?: string };
  className?: string;
}
const PRESETS: Record<WildHuntPreset, { background: string; ink: string }> = {
  vermilion: { background: "#e84a27", ink: "#fff8ef" },
  ink: { background: "#111315", ink: "#f8f5ef" },
  cobalt: { background: "#1b2db0", ink: "#eef0ff" },
  bone: { background: "#ebe5d8", ink: "#17130f" },
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** A static ordered-dither mask, drawn without reading cross-origin image pixels. */
function Dither() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const draw = () => {
      const width = Math.max(1, Math.ceil(canvas.clientWidth / 5));
      const height = Math.max(1, Math.ceil(canvas.clientHeight / 5));
      canvas.width = width; canvas.height = height;
      const pixels = context.createImageData(width, height);
      for (let y = 0; y < height; y++) {
        const f = Math.max(0, Math.min(1, (y / height - .42) / .5));
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4;
          pixels.data[i] = 17; pixels.data[i + 1] = 19; pixels.data[i + 2] = 21;
          pixels.data[i + 3] = BAYER[(y % 4) * 4 + x % 4] < f * 16 ? 255 : 0;
        }
      }
      context.putImageData(pixels, 0, 0);
    };
    draw();
    if (!("ResizeObserver" in window)) return;
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);
  return <canvas className={styles.dither} ref={ref} aria-hidden="true" />;
}

/** Two original SVGs, decorative only: a network orbit and a circuit board. */
function TechArt() {
  return <div className={styles.techPair} aria-hidden="true">
    <svg className={styles.network} viewBox="0 0 200 200" fill="none">
      <circle className={styles.ring} cx="100" cy="100" r="76"/><circle cx="100" cy="100" r="53" strokeDasharray="2 7"/><ellipse cx="100" cy="100" rx="35" ry="76" transform="rotate(48 100 100)"/><path d="M24 100H176M100 24V176M47 47l106 106M153 47L47 153"/><circle className={styles.node} cx="100" cy="100" r="8"/><circle className={styles.node} cx="46" cy="47" r="4"/><circle className={styles.node} cx="153" cy="153" r="4"/>
    </svg>
    <svg className={styles.circuit} viewBox="0 0 220 200" fill="none">
      <rect x="67" y="57" width="86" height="86" rx="12"/><rect x="82" y="72" width="56" height="56" rx="6"/><path className={styles.trace} d="M84 57V30H55L43 18M105 57V20M126 57V30H169L181 18M84 143v27H55l-12 12M105 143v37M126 143v27h43l12 12M67 82H37L20 65M67 105H16M153 82h30l17-17M153 105h51M67 127H37l-17 17M153 127h30l17 17"/><circle className={styles.node} cx="43" cy="18" r="4"/><circle className={styles.node} cx="181" cy="18" r="4"/><circle className={styles.node} cx="43" cy="182" r="4"/><circle className={styles.node} cx="181" cy="182" r="4"/><path d="M98 101l8 8 17-18" strokeWidth="3"/>
    </svg>
  </div>;
}

/** Altraware adaptation of the supplied poster footer: normal-flow, working links and no fixed-height mobile clipping. */
export default function WildHuntFooter({ wordmark = "altraware", image, tagline = "Mizizi ya nyumbani. Ufundi wa dunia.", sideNote = "DAR ES SALAAM · TANZANIA", columns, colophon = "Thoughtful design and engineering, rooted at home.", legal = "© Altraware Technology", backToTop = true, preset = "ink", palette, className = "" }: WildHuntFooterProps) {
  const footerImage = useMediaUrl("home-journey", image?.src || "");
  const colors = { ...PRESETS[preset], ...palette };
  const reduced = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { element.dataset.inView = "true"; observer.disconnect(); } }, { threshold: .1 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <footer ref={root} className={`${styles.footer} ${className}`} style={{ "--poster-bg": colors.background, "--poster-ink": colors.ink } as CSSProperties}>
    <div className={styles.poster}>
      {image && <div className={styles.picture} aria-hidden="true"><img src={footerImage} alt="" loading="lazy" decoding="async" style={{ objectPosition: image.position ?? "center" }}/><div className={styles.imageTint}/><Dither/>{image.cutout && <img className={styles.cutout} src={image.cutout} alt="" loading="lazy" style={{ objectPosition: image.position ?? "center" }}/>}</div>}
      <div className={styles.posterInner}>
        <div className={styles.topline}><span>ALTRAWARE · DIGITAL STUDIO</span><span>{sideNote}</span></div>
        <div className={styles.posterMain}><div><p className={styles.eyebrow}>A STUDIO FOR WHAT’S NEXT <span>✳</span></p><h2><VerticalCutReveal decoration={{ word: "ideas", node: <motion.span className={styles.ideaSticker} tabIndex={-1} whileHover={reduced ? undefined : { rotate: -10, scale: 1.12, y: -3 }} transition={SPRING_SOFT}><img src="/images/idea-mini.png" alt="" loading="lazy" decoding="async" width="177" height="282"/></motion.span> }}>Good ideas deserve</VerticalCutReveal><br/><em><VerticalCutReveal delay={0.12} decoration={{ word: "engineering.", node: <motion.span className={styles.ideaSticker} tabIndex={-1} whileHover={reduced ? undefined : { rotate: 12, scale: 1.12, y: -3 }} transition={SPRING_SOFT}><img src="/images/engineering-mini.png" alt="" loading="lazy" decoding="async" width="285" height="286"/></motion.span> }}>great engineering.</VerticalCutReveal></em></h2><p>From the first conversation to the final detail, let’s build something useful together.</p><Link href="/contact" className={styles.cta}>Start a project <span aria-hidden="true">↗</span></Link></div><TechArt/></div>
        <div className={styles.posterBottom}><span>DESIGNED WITH PURPOSE</span><span>01 / LISTEN &nbsp; · &nbsp; 02 / BUILD &nbsp; · &nbsp; 03 / GROW</span></div>
      </div>
    </div>
    <div className={styles.footerBody}>
      <div className={styles.content}>
        <div className={styles.brandArea}><Link className={styles.brand} href="/#top" aria-label="Altraware Technology home"><span className={styles.logoPlate}><ManagedImage placementId="brand-logo" src="/altraware-logo.png" alt="" width="40" height="31"/></span><span>altraware<span className={styles.brandDot}>.</span></span></Link><p>{tagline}</p><span className={styles.coordinates}><i/> {sideNote}</span></div>
        <div className={styles.columns}>{columns.map(column => <nav key={column.title} aria-label={`Footer ${column.title}`}><h3>{column.title}</h3><ul>{column.links.map(link => <li key={link.label}>{link.external || /^(mailto:|tel:|https?:)/.test(link.href) ? <a href={link.href} target={link.external ? "_blank" : undefined} rel={link.external ? "noreferrer" : undefined}>{link.label}{link.external && <span aria-hidden="true"> ↗</span>}</a> : <Link href={link.href}>{link.label}</Link>}</li>)}</ul></nav>)}</div>
      </div>
      <div className={styles.legal}><span>{legal}</span><span>{colophon}</span>{backToTop && <a href="#">Back to top ↑</a>}</div>
      <div className={styles.wordmark} aria-hidden="true">{wordmark}<span>.</span></div>
    </div>
  </footer>;
}
