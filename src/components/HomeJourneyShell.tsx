"use client";

import React from "react";
import { HomeMobileHeader } from "./HomeMobileHeader";
import { StudioCurtain } from "./StudioCurtain";
import { Journey } from "./Journey";
import { AppSection } from "./AppSection";
import { RevealFooter } from "./RevealFooter";
import AmourSunrisePreloader from "./ui/amour-sunrise-preloader";

export function HomeJourneyShell() {
  return (
    <>
      <AmourSunrisePreloader />
      <a className="skip" href="#app">
        Skip introduction
      </a>
      <HomeMobileHeader />
      <Journey />
      <StudioCurtain />
      <AppSection />
      <RevealFooter />
    </>
  );
}
