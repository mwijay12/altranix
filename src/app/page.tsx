import React from "react";
import { pageSeo, SITE_DESCRIPTION } from "@/lib/seo";

export const metadata = { ...pageSeo("/", "Software studio in Dar es Salaam", SITE_DESCRIPTION), title: { absolute: "Altraware Technology — Software studio in Dar es Salaam" } };
import { HomeJourneyShell } from "@/components/HomeJourneyShell";

export default function HomePage() {
  return <HomeJourneyShell />;
}
