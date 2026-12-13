"use client";

import React, { useLayoutEffect, useRef, useState } from "react";
import { isReturningHome } from "@/lib/home-visit";
import { HomeMobileHeader } from "./HomeMobileHeader";
import { StudioCurtain } from "./StudioCurtain";
import { Journey } from "./Journey";
import { AppSection } from "./AppSection";
import { RevealFooter } from "./RevealFooter";
import AmourSunrisePreloader from "./ui/amour-sunrise-preloader";

export function HomeJourneyShell() {
  const [returning, setReturning] = useState<boolean | null>(null);
  // Preserve the first decision across React's development Strict Mode effect replay.
  const visit = useRef<boolean | null>(null);
  useLayoutEffect(() => {
    if (visit.current === null) {
      let storage: Storage | undefined;
      try { storage = window.sessionStorage; } catch { /* fall back to memory */ }
      visit.current = isReturningHome(storage);
    }
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    let frame = 0;
    const goToTop = () => {
      if (location.hash && location.hash !== "#top") return;
      window.scrollTo({ top: 0, behavior: "instant" });
      // Next's history restoration can run after the route mounts.
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!location.hash || location.hash === "#top") window.scrollTo({ top: 0, behavior: "instant" });
      });
    };
    if (visit.current) goToTop();
    setReturning(visit.current);
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      setReturning(true);
      goToTop();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("pageshow", onPageShow);
      cancelAnimationFrame(frame);
      history.scrollRestoration = previousRestoration;
    };
  }, []);
  return (
    <>
      {returning === false && <AmourSunrisePreloader />}
      <a className="skip" href="#app">
        Skip introduction
      </a>
      <HomeMobileHeader />
      <Journey returning={returning} />
      <StudioCurtain />
      <AppSection />
      <RevealFooter />
    </>
  );
}
