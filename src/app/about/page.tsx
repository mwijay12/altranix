import { pageSeo } from "@/lib/seo";
import React from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, Globe2, Smartphone, Layers3 } from "lucide-react";
import styles from "./about.module.css";
import { FOUNDERS, SITE_INFO } from "@/data/altraware";
import { CtaBand } from "@/components/CtaBand";
import motionStyles from "@/components/PageMotion.module.css";
import { AboutIrisShowcase } from "@/components/AboutIrisShowcase";
import { IrisScroll } from "@/components/ui/iris-scroll";
import { ApertureScroll } from "@/components/ui/aperture-scroll-hero";
import { TextScrollReveal } from "@/components/ui/text-scroll-reveal";
import { ScrollHeading } from "@/components/ScrollHeading";

export const metadata = pageSeo("/about", "About our studio", "Meet the Altraware team: a Dar es Salaam software studio combining local insight, thoughtful design and engineering.");

const WHY_ITEMS = [
  {
    index: "01",
    title: "Local insight",
    desc: "Mobile money, Kiswahili and the realities our clients work in.",
  },
  {
    index: "02",
    title: "Clear process",
    desc: "Fixed packages, defined timelines and written agreements.",
  },
  {
    index: "03",
    title: "Long-term support",
    desc: "Hosting, updates and maintenance after delivery.",
  },
  {
    index: "04",
    title: "Privacy-minded engineering",
    desc: "We collect only the data a system genuinely needs (PDPA 2022 aligned).",
  },
];

const THREE_AREAS = [
  {
    num: "01",
    title: "Websites",
    desc: "Fast, mobile-first sites in Kiswahili and English that help businesses be found and contacted — from simple landing pages to full business sites with booking or ordering.",
  },
  {
    num: "02",
    title: "Apps",
    desc: "Web and mobile applications built to fit how our clients actually work.",
  },
  {
    num: "03",
    title: "Business systems",
    desc: "Purpose-built platforms such as Faida POS for retail and CareTrack for care centres, designed to work well where connectivity and resources are limited.",
  },
];

const AREA_ICONS = [Globe2, Smartphone, Layers3];

export default function AboutPage() {
  return (
    <div className={motionStyles.page}>
      {/* Header */}
      <section className="relative overflow-hidden border-b border-[var(--border-hairline)]">
        
        
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            Our Story · Mizizi
          </p>
          <h1 className="font-serif-display mt-4 max-w-4xl text-5xl leading-[1.02] tracking-tight text-[var(--ink-primary)] sm:text-6xl lg:text-7xl">
            From Dar es Salaam,{" "}
            <span className="italic text-[var(--accent-terracotta)]">
              to the world.
            </span>
          </h1>
          <p className="mt-8 max-w-3xl text-lg leading-relaxed text-[var(--ink-secondary)]">
            We help organisations move from paper, spreadsheets and scattered
            tools to reliable digital systems. Founded by David Mwijage and
            Clemence Ng’unda, we build with data privacy in mind, work in
            clear phases with written agreements, and stay with our clients
            after launch through maintenance and support plans.
          </p>
          <a className={styles.heroLink} href="#our-approach">Discover our approach <ArrowDown size={16}/></a>
          <svg className={styles.heroArt} viewBox="0 0 240 240" fill="none" aria-hidden="true"><circle cx="120" cy="120" r="93"/><ellipse cx="120" cy="120" rx="40" ry="93"/><path d="M27 120h186M42 73h156M42 167h156M120 27v186"/><circle cx="120" cy="120" r="7"/></svg>
        </div>
      </section>

      <section id="our-approach" className={styles.statement}><div><p>OUR APPROACH · NJIA YETU</p><TextScrollReveal as="h2" text="Good technology begins with listening." preset="blur-reveal" theme="dark" className="!mx-0 !max-w-none !items-start !px-0 !py-0 !text-left"/><div className={styles.statementCopy}><p>We start with the everyday work: the people, the process and the problems that need solving. Then we agree on a clear scope before building.</p><Link href="/process">Explore our process <ArrowRight size={16}/></Link></div></div></section>

      <ApertureScroll
        titleStart="From idea"
        titleEnd="to impact."
        description="We bring design and engineering together to turn a clear idea into something useful for the people behind it."
        primaryCta={{ label: "Start a project", href: "/contact" }}
        secondaryCta={{ label: "See our process", href: "/process" }}
        scrollScreens={2.2}
      />

      {/* Three Areas */}
      <section className="border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            What we do
          </p>
          <ScrollHeading first="Three areas." accent="One standard." className="font-serif-display mt-3 text-4xl text-[var(--ink-primary)] sm:text-5xl" />

          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {THREE_AREAS.map((area, index) => {
              const Icon = AREA_ICONS[index];
              return <article
                key={area.num}
                className={`${styles.area} border-t border-[var(--border-hairline)] pt-6`}
              >
                <Icon size={23} strokeWidth={1.5} className={styles.areaIcon} aria-hidden="true"/>
                <span className="font-mono-tech text-sm font-semibold text-[var(--accent-terracotta)]">
                  {area.num}
                </span>
                <h3 className="font-serif-display mt-3 text-3xl text-[var(--ink-primary)]">
                  {area.title}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-[var(--ink-secondary)]">
                  {area.desc}
                </p>
              </article>;
            })}
          </div>
          <Link href="/services" className={styles.textLink}>Explore our services <ArrowRight size={16}/></Link>
        </div>
      </section>

      {/* The People */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-muted)]/35">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
            The people
          </p>
          <h2 className="font-serif-display mt-3 text-4xl text-[var(--ink-primary)] sm:text-5xl">
            Founded by <span className="italic">two builders.</span>
          </h2>

          <div className="mt-12 grid gap-12 md:grid-cols-2">
            {FOUNDERS.map((founder) => (
              <article key={founder.name}>
                <div className={styles.portrait}>
                  <img
                    src={founder.image}
                    alt={`Portrait of ${founder.name}`} loading="lazy" decoding="async"
                    className={styles.portraitImage}
                  />
                </div>
                <div className="mt-6">
                  <p className="font-mono-tech text-[13px] uppercase tracking-[0.14em] text-[var(--accent-terracotta)]">
                    {founder.role}
                  </p>
                  <h3 className="font-serif-display mt-1.5 text-3xl text-[var(--ink-primary)]">
                    {founder.name}
                  </h3>
                  <p className="mt-2.5 text-base leading-relaxed text-[var(--ink-secondary)]">
                    {founder.bio}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {founder.focus.map((f) => (
                      <span
                        key={f}
                        className="font-mono-tech rounded-full border border-[var(--border-hairline)] px-3 py-1 text-[13px] text-[var(--ink-secondary)]"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Restored iris reveal; keep the newer Faida story as the next chapter. */}
      <IrisScroll text="Every system we ship begins in Dar es Salaam." at={6} image={{ src: "/images/dar-retail-pos.webp", alt: "Illustration of a retailer using a point-of-sale terminal" }} length={1.5} ground="#060709" ink="#f7f5f0" weight={500}>
        <div className="flex min-h-[560px] h-full flex-col justify-end bg-[linear-gradient(0deg,rgba(6,7,9,0.85),rgba(6,7,9,0.15)_65%)] p-6 pb-12 text-[#f7f5f0] md:p-[5vw] md:pb-[7vh]">
          <h3 className="max-w-[14ch] text-[clamp(2.4rem,5.8vw,5.2rem)] leading-[.98] tracking-[-.04em]">Mizizi ya nyumbani. Ufundi wa dunia.</h3>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/85">From retail to education and care, we build around the people and everyday work that matter.</p>
          <div className="mt-6 flex flex-wrap gap-3"><Link href="/impact" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#e84a27] px-6 text-sm font-semibold text-white">Explore our work <ArrowRight size={16}/></Link><Link href="/platforms" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/50 bg-black/50 px-6 text-sm font-semibold text-white">See our platforms <ArrowRight size={16}/></Link></div>
        </div>
      </IrisScroll>
      <AboutIrisShowcase />

      {/* Why Altraware */}
      <section className="border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono-tech text-sm uppercase tracking-[0.16em] text-[var(--accent-terracotta)]">
                Why Altraware
              </p>
              <h2 className="font-serif-display mt-3 text-4xl text-[var(--ink-primary)] sm:text-5xl">
                Local insight. <span className="italic">Global craft.</span>
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[var(--ink-secondary)]">
                Small and medium businesses, schools, clinics, care centres,
                NGOs and contractors in Tanzania — with growing work for clients
                elsewhere in East Africa and internationally.
              </p>
              <Link href="/impact" className={styles.textLink}>See selected work <ArrowRight size={16}/></Link>
            </div>

            <div className="grid gap-8 sm:grid-cols-2 lg:col-span-7">
              {WHY_ITEMS.map((item) => (
                <article
                  key={item.title}
                  className="border-t border-[var(--border-hairline)] pt-5"
                >
                  <span className="font-mono-tech text-sm text-[var(--accent-terracotta)]">
                    {item.index}
                  </span>
                  <h3 className="mt-2 text-lg font-medium text-[var(--ink-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-[var(--ink-secondary)]">
                    {item.desc}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* Studio in Motion Gallery */}
          <div className="mt-20 border-t border-[var(--border-hairline)] pt-12">
            <p className="font-mono-tech mb-6 text-sm uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
              The studio in motion
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { src: SITE_INFO.streetImage, label: "Dar es Salaam commerce" },
                {
                  src: SITE_INFO.communityImage,
                  label: "Engineering & product studio",
                },
                {
                  src: SITE_INFO.analyticsImage,
                  label: "Analytics that owners read",
                },
                {
                  src: "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497492/faidahq.png",
                  label: "Faida POS Terminal & Dashboard",
                },
              ].map((photo) => (
                <figure key={photo.label} className="m-0">
                  <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[var(--bg-muted)]">
                    <img
                      src={photo.src}
                      alt={photo.label} loading="lazy" decoding="async"
                      className={styles.galleryImage}
                    />
                  </div>
                  <figcaption className="mt-2.5 text-sm text-[var(--ink-secondary)]">
                    {photo.label}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="• Next chapter"
        title="let’s write your story next."
        subtitle="Tell us what you are building — whether a clean business website, an operational mobile app, or a full retail or school system."
      />
    </div>
  );
}
