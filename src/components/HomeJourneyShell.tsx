"use client";

import React, { useEffect } from "react";
import { startWheelGlide } from "@/lib/wheelGlide";
import { Journey } from "./Journey";
import { AppSection } from "./AppSection";
import { RevealFooter } from "./RevealFooter";

export function HomeJourneyShell() {
  useEffect(() => startWheelGlide(), []);

  return (
    <>
      <a className="skip" href="#app">
        Skip introduction
      </a>
      <Journey />
      <AppSection />
      <RevealFooter />
    </>
  );
}
