import { FOUNDERS, PROJECTS, SECTORS, SERVICES, SITE_INFO } from "./altraware";

/** Known website image placements; entries without a live rendering are read-only. */
export type MediaPlacement = { id: string; label: string; section: string; src: string; note?: string; editable?: boolean };
export const MEDIA_INVENTORY: MediaPlacement[] = [
  { editable: false, id: "favicon", label: "Site favicon", section: "Brand", src: "/altraware-logo.png", note: "Currently shares the site logo." },
  { id: "brand-logo", label: "Altraware logo", section: "Brand", src: "/altraware-logo.png", note: "Used in navigation, footer and demo screens." },
  { editable: false, id: "social-card", label: "Social sharing card", section: "Brand", src: "/images/altraware-social.png" },
  { id: "home-journey", label: "Home journey and footer", section: "Home", src: "/images/dar-studio-journey.webp" },
  { id: "home-work", label: "Home work artwork", section: "Home", src: "/images/work-studio-art.webp" },
  { id: "about-retail", label: "Retail story illustration", section: "About", src: SITE_INFO.streetImage },
  { id: "about-community", label: "Studio story illustration", section: "About", src: SITE_INFO.communityImage },
  { id: "about-analytics", label: "Analytics image", section: "About", src: SITE_INFO.analyticsImage, note: "Also used on Process." },
  ...FOUNDERS.map((person, i) => ({ id: `founder-${i + 1}`, label: person.name, section: "About", src: person.image })),
  ...SERVICES.flatMap(service => service.images.map((image, i) => ({ id: `service-${service.id}-${i + 1}`, label: image.caption, section: "Services", src: image.src }))),
  ...PROJECTS.flatMap(project => [
    { id: `project-${project.id}`, label: project.title, section: "Projects", src: project.image },
    ...(project.secondaryImage ? [{ id: `project-${project.id}-secondary`, label: `${project.title} · additional image`, section: "Projects", src: project.secondaryImage, editable: project.id === "caretrack" }] : []),
  ]),
  ...SECTORS.map((sector, i) => ({ id: `sector-${i + 1}`, label: sector.name, section: "Impact", src: sector.image })),
  { id: "process-art", label: "Process background art", section: "Process", src: "/images/process-path-art.webp" },
  ...["discovery", "design", "engineering", "launch", "support"].map(name => ({ id: `process-${name}`, label: `Process · ${name}`, section: "Process", src: `/images/process-${name}.webp`, note: "AI-generated decorative image." })),
];
