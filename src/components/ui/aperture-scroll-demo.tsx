import { ApertureScroll } from "@/components/ui/aperture-scroll-hero";

/** Example composition; the About page uses its own project-specific copy. */
export default function ApertureScrollDemo() {
  return <div className="w-full"><ApertureScroll titleStart="Websites that" titleEnd="open up." description="Thoughtful websites and digital tools, shaped around the people who use them." primaryCta={{ label: "Start a project", href: "/contact" }} secondaryCta={{ label: "See our work", href: "/impact" }}/><div className="flex min-h-[40vh] items-center justify-center bg-white text-neutral-500">The page carries on here.</div></div>;
}
