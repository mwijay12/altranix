import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { PROJECTS } from "@/data/altraware";
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/services", "/platforms", "/impact", "/pricing", "/process", "/contact", "/privacy", "/terms"];
  return pages.map(path => ({ url: `${SITE_URL}${path || "/"}`, ...(path === "/services" ? { images: [`${SITE_URL}/images/web-development-photo.webp`, `${SITE_URL}/images/web-design-photo.webp`] } : path === "/impact" ? { images: [...new Set(PROJECTS.map(project => project.image))] } : {}) }));
}
