"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { IrisScroll } from "@/components/ui/iris-scroll";

export function AboutIrisShowcase() {
  return (
    <IrisScroll
      text="Every system we ship begins in Dar es Salaam."
      at={6}
      image={{
        src: "/images/dar-retail-pos.png",
        alt: "Faida POS running live in a Dar es Salaam retail store",
      }}
      length={1.8}
      ground="#060709"
      ink="#f7f5f0"
      weight={500}
    >
      <div className="flex h-full flex-col justify-end bg-[linear-gradient(0deg,rgba(6,7,9,0.78),rgba(6,7,9,0.22)_58%,rgba(6,7,9,0.18))] p-[5vw] pb-[7vh] text-[#f7f5f0]">
        <h3 className="font-serif-display max-w-[14ch] text-[clamp(2.4rem,5.8vw,5.2rem)] leading-[0.94] font-medium tracking-[-0.04em]">
          Mizizi ya nyumbani. Ufundi wa dunia.
        </h3>
        <p className="mt-4 max-w-[28rem] text-[16px] leading-[24px] text-[#f7f5f0]/85">
          From Kariakoo retail counters to university campuses — offline-first
          software crafted for Tanzanian connectivity and M-Pesa.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/impact"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#e84a27] px-6 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-85"
          >
            <span>Explore 11 live systems</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href="/platforms"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/30 bg-black/45 px-6 text-xs font-medium text-white backdrop-blur-md transition hover:bg-black/70"
          >
            <span>Try Faida POS demo</span>
          </Link>
        </div>
      </div>
    </IrisScroll>
  );
}
