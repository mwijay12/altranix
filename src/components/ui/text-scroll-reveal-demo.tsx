"use client";
import { TEXT_SCROLL_PRESETS, TextScrollReveal, type TextScrollPreset, type TextScrollTheme } from "@/components/ui/text-scroll-reveal";

export default function TextScrollRevealDemo({ theme = "auto", preset = "blur-reveal", accentColor = "#e84a27", dimOpacity = 0.25, showAllPresets = true }: { theme?: TextScrollTheme; preset?: TextScrollPreset; accentColor?: string; dimOpacity?: number; showAllPresets?: boolean }) {
  const items = showAllPresets ? TEXT_SCROLL_PRESETS : TEXT_SCROLL_PRESETS.filter(item => item.id === preset);
  return <div className="w-full"><p className="px-4 pt-20 text-center text-xs uppercase tracking-widest">Scroll down to preview ↓</p><div className="mx-auto max-w-[1100px] divide-y divide-black/10 dark:divide-white/10">{items.map(item => <TextScrollReveal key={item.id} label={item.label} preset={item.id} theme={theme} accentColor={accentColor} dimOpacity={dimOpacity}/>)}</div><div className="h-[35vh]" aria-hidden="true"/></div>;
}
