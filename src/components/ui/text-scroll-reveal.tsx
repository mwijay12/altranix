"use client";

import React, { useId, useMemo, useRef, useSyncExternalStore } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { cn } from "@/lib/utils";

export type TextScrollTheme = "auto" | "light" | "dark";
export type TextScrollPreset = "blur-reveal" | "fade-in" | "change-color" | "scale-reveal" | "random-stagger" | "random-scale" | "overscale" | "slide";
export interface TextScrollRevealProps extends React.HTMLAttributes<HTMLElement> {
  text?: string;
  label?: string;
  preset?: TextScrollPreset;
  accentColor?: string;
  dimOpacity?: number;
  theme?: TextScrollTheme;
  as?: "h1" | "h2" | "h3" | "p" | "div";
}
export const DEFAULT_SCROLL_TEXT = "Thoughtful design and engineering, shaped around the people who use it.";
export const TEXT_SCROLL_PRESETS: Array<{ id: TextScrollPreset; label: string }> = [
  { id: "blur-reveal", label: "001 Blur Reveal" }, { id: "fade-in", label: "002 Fade in" },
  { id: "change-color", label: "003 Change color" }, { id: "scale-reveal", label: "004 Scale reveal" },
  { id: "random-stagger", label: "005 Random Stagger" }, { id: "random-scale", label: "006 Random Scale" },
  { id: "overscale", label: "007 Overscale" }, { id: "slide", label: "008 Slide" },
];
const seededUnit = (index: number, salt = 17) => { const x = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); };
const subscribe = () => () => {};

function WordToken({ word, index, total, progress, preset, dimOpacity, accentColor, mutedColor }: { word: string; index: number; total: number; progress: MotionValue<number>; preset: TextScrollPreset; dimOpacity: number; accentColor: string; mutedColor: string }) {
  const safeTotal = Math.max(1, total);
  const random = preset === "random-stagger" || preset === "random-scale";
  const start = random ? seededUnit(index, 31) * 0.72 : (index / safeTotal) * 0.78;
  const end = Math.min(1, start + Math.max(0.14, 1.8 / safeTotal));
  const initialScale = preset === "scale-reveal" ? 0.82 : preset === "overscale" ? 1.5 : preset === "random-scale" ? 0.45 + seededUnit(index, 53) * 0.85 : 1;
  const initialY = preset === "slide" ? 36 : preset === "overscale" ? 6 : 0;
  const initialOpacity = preset === "change-color" ? 1 : dimOpacity;
  const initialBlur = preset === "blur-reveal" || preset === "random-scale" ? "blur(8px)" : "blur(0px)";
  const opacity = useTransform(progress, [start, end], [initialOpacity, 1]);
  const scale = useTransform(progress, [start, end], [initialScale, 1]);
  const y = useTransform(progress, [start, end], [initialY, 0]);
  const filter = useTransform(progress, [start, end], [initialBlur, "blur(0px)"]);
  const color = useTransform(progress, [start, end], [mutedColor, accentColor]);
  return <span className={cn("mr-[0.26em] inline-block", preset === "slide" && "overflow-hidden align-bottom")}><motion.span style={{ opacity, scale, y, filter, color: preset === "change-color" ? color : undefined }} className="inline-block origin-center">{word}</motion.span></span>;
}

export const TextScrollReveal = React.forwardRef<HTMLElement, TextScrollRevealProps>(function TextScrollReveal({ text = DEFAULT_SCROLL_TEXT, label, preset = "blur-reveal", accentColor = "#e84a27", dimOpacity = 0.25, theme = "auto", as: Tag = "p", className, style, ...rest }, ref) {
  const containerRef = useRef<HTMLElement>(null);
  const labelId = useId();
  const reduced = useReducedMotion();
  // Full static text is rendered on the server and when JS is unavailable.
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start 0.82", "end 0.42"] });
  const progress = useSpring(scrollYProgress, { stiffness: 150, damping: 28, mass: 0.22 });
  const words = useMemo(() => text.trim().split(/\s+/).filter(Boolean), [text]);
  const safeDim = Number.isFinite(dimOpacity) ? Math.max(0.05, Math.min(0.85, dimOpacity)) : 0.25;
  const colour = theme === "dark" ? "text-zinc-100" : theme === "light" ? "text-zinc-950" : "text-[var(--ink-primary)]";
  const muted = theme === "dark" ? "#a1a1aa" : "#71717a";
  return <section {...rest} ref={node => { containerRef.current = node; if (typeof ref === "function") ref(node); else if (ref) ref.current = node; }} aria-labelledby={label ? labelId : undefined} className={cn("relative mx-auto flex w-full max-w-[820px] flex-col items-center px-6 py-20 text-center sm:py-28", colour, className)} style={style}>
    {label && <span id={labelId} className={cn("mb-4 text-xs font-medium tracking-[.08em] uppercase", theme === "dark" ? "text-zinc-400" : "text-[var(--ink-secondary)]")}>{label}</span>}
    <Tag className="text-[clamp(1.5rem,3.3vw,2.65rem)] leading-[1.16] font-semibold tracking-[-0.03em]">
      {!hydrated || reduced ? text : <><span className="sr-only">{text}</span><span aria-hidden="true">{words.map((word, index) => <WordToken key={`${index}-${word}`} word={word} index={index} total={words.length} progress={progress} preset={preset} dimOpacity={safeDim} accentColor={accentColor} mutedColor={muted} />)}</span></>}
    </Tag>
  </section>;
});
TextScrollReveal.displayName = "TextScrollReveal";
export { TextScrollReveal as component, TextScrollReveal as Component };
export default TextScrollReveal;
