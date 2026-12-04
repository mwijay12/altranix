import React from "react";
import { SITE_INFO } from "@/data/altraware";
import WildHuntFooter from "./ui/wild-hunt-footer";

export function RevealFooter() {
  return <><WildHuntFooter
    image={{ src: "/images/dar-studio-journey.webp", position: "center 45%" }}
    wordmark="altraware"
    tagline="Mizizi ya nyumbani. Ufundi wa dunia."
    sideNote="DAR ES SALAAM · 6.7924° S · 39.2083° E"
    legal={`© ${new Date().getFullYear()} Altraware Technology. All rights reserved.`}
    colophon="Made in Dar es Salaam · Rooted at home, engineered for the world."
    columns={[
      { title: "Explore", links: [{ label: "About the studio", href: "/about" }, { label: "Services & craft", href: "/services" }, { label: "Faida POS & CareTrack", href: "/platforms" }, { label: "Selected work", href: "/impact" }] },
      { title: "Engagement", links: [{ label: "Pricing & estimator", href: "/pricing" }, { label: "5-phase delivery", href: "/process" }, { label: "Project brief", href: "/contact" }, { label: "Faida POS APK", href: SITE_INFO.faidaApkUrl, external: true }] },
      { title: "Studio", links: [{ label: "Email the studio", href: `mailto:${SITE_INFO.email}` }, { label: SITE_INFO.phone, href: `tel:${SITE_INFO.phone.replace(/\s+/g, "")}` }, { label: "WhatsApp", href: SITE_INFO.whatsappUrl, external: true }, { label: "Privacy", href: "/privacy" }, { label: "Terms", href: "/terms" }, ...(process.env.NODE_ENV !== "production" ? [{ label: "Workspace preview", href: "/admin" }] : [])] },
    ]}
  /><div id="download" /></>;
}
