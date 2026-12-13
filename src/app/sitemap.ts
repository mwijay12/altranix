import type { MetadataRoute } from "next";
import { SITE_URL, SOCIAL_IMAGE } from "@/lib/seo";
import { FOUNDERS, PROJECTS, SECTORS, SERVICES, SITE_INFO } from "@/data/altraware";
import { getMediaOverrides } from "@/lib/server/media-store";

export const dynamic = "force-dynamic";

const absolute = (url: string) => new URL(url, `${SITE_URL}/`).href;
const unique = (urls: string[]) => [...new Set(urls.map(absolute))];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // A temporary storage outage must not take the whole sitemap offline.
  const overrides = await getMediaOverrides().catch(() => ({} as Record<string, { url: string }>));
  const image = (id: string, fallback: string) => overrides[id]?.url || fallback;
  const pages = ["", "/about", "/services", "/platforms", "/impact", "/pricing", "/process", "/contact", "/privacy", "/terms"];
  const faida = PROJECTS.find(project => project.id === "faida-pos");
  const projectImages = PROJECTS.flatMap(project => project.secondaryImage ? [image(`project-${project.id}`, project.image), image(`project-${project.id}-secondary`, project.secondaryImage)] : [image(`project-${project.id}`, project.image)]);
  const imageMap: Record<string, string[]> = {
    "": [image("home-journey", "/images/dar-studio-journey.webp"), image("home-work", "/images/work-studio-art.webp"), SITE_INFO.heroImage, SOCIAL_IMAGE, image("brand-logo", "/altraware-logo.png"), ...(faida ? [image(`project-${faida.id}`, faida.image)] : [])],
    "/about": [image("about-retail", SITE_INFO.streetImage), image("about-community", SITE_INFO.communityImage), image("about-analytics", SITE_INFO.analyticsImage), SITE_INFO.rememberImage, ...FOUNDERS.map((founder, i) => image(`founder-${i + 1}`, founder.image)), ...(faida ? [image(`project-${faida.id}`, faida.image)] : [])],
    "/services": SERVICES.flatMap(service => service.images.map((item, i) => image(`service-${service.id}-${i + 1}`, item.src))),
    "/platforms": faida ? [image(`project-${faida.id}`, faida.image), ...(faida.secondaryImage ? [image(`project-${faida.id}-secondary`, faida.secondaryImage)] : [])] : [],
    "/impact": [...projectImages, ...SECTORS.map((sector, i) => image(`sector-${i + 1}`, sector.image))],
    "/process": [image("process-art", "/images/process-path-art.webp"), ...["discovery", "design", "engineering", "launch", "support"].map(name => image(`process-${name}`, `/images/process-${name}.webp`)), image("about-analytics", SITE_INFO.analyticsImage), SITE_INFO.rememberImage],
  };
  return pages.map(path => ({ url: `${SITE_URL}${path || "/"}`, ...(imageMap[path]?.length ? { images: unique(imageMap[path]) } : {}) }));
}
