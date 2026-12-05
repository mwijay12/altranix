import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { FOUNDERS, PROJECTS, SITE_INFO } from "@/data/altraware";

const absolute = (url: string) => new URL(url, `${SITE_URL}/`).href;
const unique = (urls: string[]) => [...new Set(urls.map(absolute))];

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/services", "/platforms", "/impact", "/pricing", "/process", "/contact", "/privacy", "/terms"];
  const faida = PROJECTS.find(project => project.id === "faida-pos");
  const imageMap: Record<string, string[]> = {
    "": ["/images/dar-studio-journey.webp"],
    "/about": [SITE_INFO.streetImage, SITE_INFO.communityImage, ...FOUNDERS.map(founder => founder.image), ...(faida ? [faida.image] : [])],
    "/services": ["/images/web-development-photo.webp", "/images/web-design-photo.webp"],
    "/platforms": faida ? [faida.image] : [],
    "/impact": PROJECTS.map(project => project.image),
    "/process": ["discovery", "design", "engineering", "launch", "support"].map(name => `/images/process-${name}.webp`),
  };
  return pages.map(path => ({ url: `${SITE_URL}${path || "/"}`, ...(imageMap[path]?.length ? { images: unique(imageMap[path]) } : {}) }));
}
