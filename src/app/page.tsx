import React from "react";
import { AltrawareHero } from "@/components/AltrawareHero";
import { MarqueeBand } from "@/components/MarqueeBand";
import { HomeSections } from "@/components/HomeSections";
import { CtaBand } from "@/components/CtaBand";

export default function HomePage() {
  return (
    <>
      {/* Note: If you paste AISeoAgencyHeaderOrbito.tsx from jiro.build later, it can be mounted right here at the top of the page. */}
      <AltrawareHero />
      <MarqueeBand />
      <HomeSections />
      <CtaBand />
    </>
  );
}
