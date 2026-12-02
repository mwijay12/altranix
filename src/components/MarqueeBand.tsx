import React from "react";
import { MARQUEE_ITEMS } from "@/data/altraware";

export function MarqueeBand() {
  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div className="overflow-hidden border-b border-[var(--border-hairline)] bg-[#0A1735] py-3.5 text-[#F5F2EB]">
      <div className="animate-marquee items-center gap-8">
        {repeated.map((item, idx) => (
          <div key={idx} className="flex items-center gap-8">
            <span className="font-mono-tech whitespace-nowrap text-xs font-medium tracking-[0.18em]">
              {item}
            </span>
            <span className="text-[#E0724A]" aria-hidden="true">
              ✦
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
