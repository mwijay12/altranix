"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { ArrowUpRight, Minus, Pause, Play, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./kiln-pixel-heat-hero.module.css";

export interface PixelHeatHeroProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  word?: string;
  className?: string;
}

const colours = ["#37211c", "#78321f", "#bd4925", "#ed7541", "#ffb765", "#ffe0a3"];
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const smooth = (v: number) => v * v * (3 - 2 * v);
const noise = (x: number, y: number) => {
  const ix = Math.floor(x), iy = Math.floor(y), dx = smooth(x - ix), dy = smooth(y - iy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return a + (b - a) * dx + (c - a) * dy + (a - b - c + d) * dx * dy;
};

/** Lightweight pixel-heat field: draws only while visible, and remains still for reduced motion. */
function HeatField({ playing, intensity, word }: { playing: boolean; intensity: number; word: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const live = useRef({ playing, intensity, word });
  const redraw = useRef<(() => void) | null>(null);
  useEffect(() => { live.current = { playing, intensity, word }; redraw.current?.(); }, [playing, intensity, word]);
  useEffect(() => {
    const canvas = canvasRef.current;
    const panel = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    const mask = document.createElement("canvas");
    const maskCtx = mask.getContext("2d", { willReadFrequently: true });
    if (!canvas || !panel || !ctx || !maskCtx) return;
    let cols = 0, rows = 0, width = 0, height = 0, cell = 12, frame = 0, last = 0, time = 0;
    let visible = false, disposed = false, pointerX = -1000, pointerY = -1000;
    let letterData = new Uint8ClampedArray(0);
    const measure = () => {
      width = panel.clientWidth; height = panel.clientHeight;
      if (!width || !height) return;
      // Coarser cells on small screens and larger displays keep work bounded.
      cell = Math.max(12, Math.ceil(width / 115));
      cols = Math.ceil(width / cell); rows = Math.ceil(height / cell);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mask.width = cols; mask.height = rows;
      maskCtx.clearRect(0, 0, cols, rows);
      maskCtx.fillStyle = "#fff";
      maskCtx.textAlign = "center"; maskCtx.textBaseline = "middle";
      maskCtx.font = `900 ${Math.max(6, Math.min(rows * 0.34, cols / Math.max(5, live.current.word.length * 0.65)))}px sans-serif`;
      maskCtx.fillText(live.current.word.toUpperCase().slice(0, 14), cols / 2, rows * 0.45, cols * 0.9);
      letterData = maskCtx.getImageData(0, 0, cols, rows).data;
    };
    const draw = () => {
      if (!cols || !rows) return;
      ctx.clearRect(0, 0, width, height);
      const level = live.current.intensity;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const px = x * cell, py = y * cell;
          const cloud = noise(x / 14 + time * 0.12, y / 13 - time * 0.08) * 0.68 + noise(x / 6 - time * 0.08, y / 6 + time * 0.06) * 0.32;
          const dx = px - pointerX, dy = py - pointerY;
          const brush = Math.exp(-(dx * dx + dy * dy) / 13000) * 0.35;
          const letter = letterData[(y * cols + x) * 4 + 3] > 110;
          const edge = (y / rows) - (0.67 + noise(x / 5, time * 0.08) * 0.23);
          if (!letter && (edge > 0 || cloud < 0.29)) continue;
          const heat = clamp(cloud * 0.8 + brush + (level - 1) * 0.14 + (letter ? 0.4 : 0), 0, 0.999);
          ctx.fillStyle = colours[Math.floor(heat * colours.length)];
          ctx.fillRect(px, py, cell - 1.5, cell - 1.5);
        }
      }
    };
    const tick = (now: number) => {
      if (!visible || document.hidden || !live.current.playing || disposed) { frame = 0; return; }
      if (!last || now - last >= 50) { time += last ? Math.min((now - last) / 1000, 0.1) : 0; last = now; draw(); }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      if (disposed) return;
      measure(); draw();
      if (visible && !document.hidden && live.current.playing && !frame) { last = 0; frame = requestAnimationFrame(tick); }
      else if ((!visible || document.hidden || !live.current.playing) && frame) { cancelAnimationFrame(frame); frame = 0; }
    };
    redraw.current = sync;
    const onMove = (event: PointerEvent) => { if (event.pointerType !== "mouse" || !live.current.playing) return; const rect = panel.getBoundingClientRect(); pointerX = event.clientX - rect.left; pointerY = event.clientY - rect.top; };
    const onLeave = () => { pointerX = -1000; pointerY = -1000; };
    const resizeObserver = new ResizeObserver(sync);
    const viewObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: 0.01 });
    resizeObserver.observe(panel); viewObserver.observe(panel);
    panel.addEventListener("pointermove", onMove, { passive: true }); panel.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => { disposed = true; cancelAnimationFrame(frame); redraw.current = null; resizeObserver.disconnect(); viewObserver.disconnect(); panel.removeEventListener("pointermove", onMove); panel.removeEventListener("pointerleave", onLeave); document.removeEventListener("visibilitychange", sync); };
  }, []);
  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />;
}

/** A section-scale adaptation of Kiln's pixel heat hero for Altraware. */
export default function PixelHeatHero({ eyebrow = "ALTRAWARE · DIGITAL CRAFT", title = "Good ideas deserve to glow.", description = "From the first sketch to a tool people can use, we bring design and engineering together.", primaryCta = { label: "Start a project", href: "/contact" }, secondaryCta = { label: "Explore our work", href: "/impact" }, word = "ALTRAWARE", className }: PixelHeatHeroProps) {
  const reduced = useReducedMotion();
  const titleId = useId();
  const [playChoice, setPlayChoice] = useState<boolean | null>(null);
  const [intensity, setIntensity] = useState(1);
  const playing = playChoice ?? !reduced;
  return <section className={cn(styles.section, className)} aria-labelledby={titleId}>
    <div data-heat-stage className={styles.panel}>
      <div className={styles.field}><HeatField playing={playing} intensity={intensity} word={word}/></div>
      <div className={styles.content}>
        <div><p className={styles.eyebrow}>{eyebrow}</p><h2 id={titleId}>{title}</h2><p className={styles.description}>{description}</p></div>
        <div className={styles.actions}><Link href={primaryCta.href} className={styles.primary}>{primaryCta.label}<ArrowUpRight size={17} aria-hidden="true"/></Link>{secondaryCta && <Link href={secondaryCta.href} className={styles.secondary}>{secondaryCta.label}<ArrowUpRight size={17} aria-hidden="true"/></Link>}</div>
      </div>
      <div className={styles.controls} role="group" aria-label="Pixel effect controls">
        <span>PIXEL FIELD <span className={styles.separator}>/</span> {playing ? "LIVE" : "PAUSED"}</span>
        <div><button type="button" aria-label="Reduce effect intensity" disabled={intensity === 0} onClick={() => setIntensity(value => Math.max(0, value - 1))}><Minus size={15} aria-hidden="true"/></button><button type="button" aria-label={playing ? "Pause pixel animation" : "Play pixel animation"} onClick={() => setPlayChoice(!playing)}>{playing ? <Pause size={15} aria-hidden="true"/> : <Play size={15} aria-hidden="true"/>}</button><button type="button" aria-label="Increase effect intensity" disabled={intensity === 2} onClick={() => setIntensity(value => Math.min(2, value + 1))}><Plus size={15} aria-hidden="true"/></button></div>
      </div>
    </div>
  </section>;
}
