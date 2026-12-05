import type { Metadata } from "next";

// Override when the permanent public domain is confirmed.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://altraware-test-9bu4-eight.vercel.app").replace(/\/$/, "");
export const SITE_DESCRIPTION = "Altraware Technology is a Dar es Salaam software studio building mobile-first websites, apps and business systems for Tanzania.";
export const SOCIAL_IMAGE = "/images/altraware-social-v2.png";
export function pageSeo(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: "Altraware Technology", title: `${title} · Altraware Technology`, description, url: path, images: [{ url: SOCIAL_IMAGE, width: 1200, height: 630, alt: "Altraware Technology — websites, apps and business systems in Dar es Salaam" }] },
    twitter: { card: "summary_large_image", title: `${title} · Altraware Technology`, description, images: [SOCIAL_IMAGE] },
  };
}
