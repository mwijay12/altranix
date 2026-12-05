import React from "react";
import { pageSeo, SITE_DESCRIPTION, SITE_URL } from "@/lib/seo";
import { SITE_INFO } from "@/data/altraware";

export const metadata = { ...pageSeo("/", "Software studio in Dar es Salaam", SITE_DESCRIPTION), title: { absolute: "Altraware Technology — Software studio in Dar es Salaam" } };
import { HomeJourneyShell } from "@/components/HomeJourneyShell";

export default function HomePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_INFO.name,
    url: SITE_URL,
    logo: `${SITE_URL}/altraware-logo.png`,
    description: SITE_DESCRIPTION,
    email: SITE_INFO.email,
    telephone: SITE_INFO.phone,
    address: { "@type": "PostalAddress", addressLocality: "Dar es Salaam", addressCountry: "TZ" },
  };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} /><HomeJourneyShell /></>;
}
