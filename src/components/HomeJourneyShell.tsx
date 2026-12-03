"use client";

import React from "react";
import { Journey } from "./Journey";
import { AppSection } from "./AppSection";
import { RevealFooter } from "./RevealFooter";
import { Navbar } from "./Navbar";

export function HomeJourneyShell() {
  return (
    <>
      <a className="skip" href="#app">
        Skip introduction
      </a>
      <Navbar />
      <Journey />
      <AppSection />
      <RevealFooter />
    </>
  );
}
