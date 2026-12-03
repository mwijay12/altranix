"use client";

import React from "react";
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
      <Journey />
      <AppSection />
      <RevealFooter />
    </>
  );
}
