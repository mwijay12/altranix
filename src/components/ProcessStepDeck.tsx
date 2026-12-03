"use client";

import React from "react";
import { StepStack, type Step } from "@/components/ui/step-stack";
import { PROCESS_PHASES } from "@/data/altraware";

const STEPS: Step[] = PROCESS_PHASES.map((phase, i) => ({
  label: `Phase ${phase.number} (${phase.week}): ${phase.title} — ${phase.summary}`,
  content: (
    <div className="h-full w-full bg-[var(--step-bg,#f7f5f0)] text-[var(--step-ink,#0b0d12)] [container-type:size]">
      <div className="flex h-full flex-col px-[8cqw] pt-[10cqw] pb-[8cqw]">
        <div className="flex items-baseline justify-between">
          <span className="font-mono-tech text-[26cqw] leading-[0.8] font-light tracking-[-0.06em] tabular-nums text-[var(--step-accent,#e84a27)]">
            {phase.number}
          </span>
          <span className="font-mono-tech text-[3.8cqw] uppercase tracking-[0.12em] text-[var(--step-mute,#4b5262)]">
            {phase.week}
          </span>
        </div>

        <span className="mt-auto text-[8.5cqw] leading-[1.04] font-medium tracking-[-0.035em]">
          {phase.title}
        </span>
        <span className="mt-[2.5cqw] text-[4.2cqw] leading-[1.38] text-[var(--step-mute,#4b5262)]">
          {phase.summary}
        </span>

        <span className="mt-[6.5cqw] flex gap-[1.6cqw]">
          {PROCESS_PHASES.map((_, j) => (
            <span
              key={j}
              className="h-[1.2cqw] flex-1 rounded-full"
              style={{
                background:
                  j <= i
                    ? "var(--step-accent, #e84a27)"
                    : "var(--step-track, rgba(11,13,18,0.12))",
              }}
            />
          ))}
        </span>
      </div>
    </div>
  ),
}));

export function ProcessStepDeck() {
  return (
    <StepStack
      steps={STEPS}
      marquee="Njia Yetu · 5 Phases"
      length={4.2}
      tint="#e84a27"
      tintInk="#ffffff"
      curl={110}
      bounce={0.45}
      marqueeClassName="text-[clamp(4.5rem,12vw,12rem)] leading-none font-light tracking-[-0.045em] text-[#f7f5f0]/88"
    >
      <div className="absolute inset-0 bg-[#060709]" />
      <div className="absolute inset-x-[-20%] bottom-0 h-[70svh] bg-[radial-gradient(50%_60%_at_50%_100%,rgba(232,74,39,0.34),rgba(245,158,11,0.12)_50%,transparent_80%)]" />
    </StepStack>
  );
}
