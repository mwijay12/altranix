import type { MetadataRoute } from "next";
import { SITE_URL, SOCIAL_IMAGE } from "@/lib/seo";
import { FOUNDERS, PROJECTS, SERVICES, SITE_INFO } from "@/data/altraware";

const absolute = (url: string) => new URL(url, `${SITE_URL}/`).href;
const unique = (urls: string[]) => [...new Set(urls.map(absolute))];

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/services", "/platforms", "/impact", "/pricing", "/process", "/contact", "/privacy", "/terms"];
  const faida = PROJECTS.find(project => project.id === "faida-pos");
  const projectImages = PROJECTS.flatMap(project => project.secondaryImage ? [project.image, project.secondaryImage] : [project.image]);
  const imageMap: Record<string, string[]> = {
    "": ["/images/dar-studio-journey.webp", SITE_INFO.heroImage, SOCIAL_IMAGE, "/altraware-logo.png", ...(faida ? [faida.image] : [])],
    "/about": [SITE_INFO.streetImage, SITE_INFO.communityImage, SITE_INFO.analyticsImage, SITE_INFO.rememberImage, ...FOUNDERS.map(founder => founder.image), ...(faida ? [faida.image] : [])],
    "/services": SERVICES.flatMap(service => service.images.map(image => image.src)),
    "/platforms": faida ? [faida.image, ...(faida.secondaryImage ? [faida.secondaryImage] : [])] : [],
    "/impact": projectImages,
    "/process": [...["discovery", "design", "engineering", "launch", "support"].map(name => `/images/process-${name}.webp`), SITE_INFO.analyticsImage, SITE_INFO.rememberImage],
  };
  return pages.map(path => ({ url: `${SITE_URL}${path || "/"}`, ...(imageMap[path]?.length ? { images: unique(imageMap[path]) } : {}) }));
}
