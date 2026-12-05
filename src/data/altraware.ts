export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  client: string;
  category:
    | "Business System"
    | "Education"
    | "E-commerce"
    | "Personal Portfolio"
    | "Non-profit"
    | "Web Platform"
    | "Food & Ordering"
    | "Studio";
  year: string;
  featured?: boolean;
  liveUrl: string;
  image: string;
  secondaryImage?: string;
  summary: string;
  tags: string[];
  highlights: string[];
}

export const SITE_INFO = {
  name: "Altraware Technology",
  shortName: "Altraware",
  taglineSw: "Mizizi ya nyumbani. Ufundi wa dunia.",
  taglineEn: "Rooted at home. Engineered for the world.",
  description:
    "We design fast, mobile-first websites, apps and business systems — in Kiswahili and English, with M-Pesa at the core and support that stays.",
  location: "Dar es Salaam, Tanzania",
  coordinates: "6.7924° S · 39.2083° E",
  founded: "Est. 2025",
  phone: "+255 792 867 427",
  whatsappUrl:
    "https://wa.me/255792867427?text=Habari%20Altraware%20%E2%80%94%20I%27d%20like%20to%20talk%20about%20a%20project.",
  advisoryWhatsappUrl:
    "https://wa.me/255760224853?text=Habari%20Altraware,%20nahitaji%20ushauri%20kuhusu%20mfumo/tovuti",
  email: "altrawaretechnology@gmail.com",
  hours: "Mon–Sat · 8:00–18:00 EAT",
  mapsUrl:
    "https://maps.google.com/maps?api=1&query=Altraware+Technology,+Dar+es+Salaam,+Tanzania",
  logoUrl: "https://altra.tanzaniareach.com/logo.png",
  heroImage: "/images/dar-studio-engineers.webp",
  streetImage: "/images/dar-retail-pos.webp",
  communityImage: "/images/dar-studio-engineers.webp",
  analyticsImage:
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=900&auto=format&fit=crop",
  rememberImage:
    "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791639444/Be_the_Website_They_Remember.png",
  faidaApkUrl:
    "https://github.com/mwijay12/faida-pos-releases/releases/download/Faida/faida.pos.apk",
  faidaRepoUrl: "https://github.com/mwijay12/faida-pos-releases",
  faidaLiveUrl: "https://faida-hq.vercel.app/",
  caretrackLiveUrl: "https://caretrack-six.vercel.app/dashboard",
};

export const MARQUEE_ITEMS = [
  "TOVUTI ZA BIASHARA",
  "FAIDA POS · OFFLINE",
  "CARETRACK CLINIC",
  "M-PESA NATIVE",
  "KISWAHILI-FIRST",
  "DAR ES SALAAM",
  "SHULEALTRA PRO",
  "PDPA 2022 COMPLIANT",
];

export const FOUNDERS = [
  {
    name: "David Mwijage",
    role: "CO-FOUNDER · ENGINEERING & ARCHITECTURE",
    bio: "Leads system architecture, core engineering practice and offline-first product development.",
    image:
      "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497527/david.jpg",
    focus: ["Next.js & TypeScript", "Offline-first SQLite", "AI Systems"],
  },
  {
    name: "Clemence Ng'unda",
    role: "CO-FOUNDER · PRODUCT & BUSINESS OPERATIONS",
    bio: "Leads client engagement, product direction and operational delivery for businesses.",
    image:
      "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497528/Clemence.png",
    focus: ["Product Strategy", "Client Delivery", "Written SLAs"],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "faida-pos",
    number: "001",
    title: "Faida POS (FaidaHQ)",
    client: "Altraware Platforms",
    category: "Business System",
    year: "2026",
    featured: true,
    liveUrl: "https://faida-hq.vercel.app/",
    image:
      "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497492/faidahq.png",
    summary:
      "Tanzania's premier retail and enterprise operating system — fast POS checkout, smart multi-branch stock inventory, threshold alerts, AI financial advisor, automated receipting, offline-first 2G SQLite sync and native M-Pesa reconciliation. Includes both web terminal and companion Flutter Android APK for store attendants.",
    tags: ["SaaS", "Retail POS", "Flutter", "AI Advisor"],
    highlights: [
      "0.8s average sale checkout",
      "100% offline-first SQLite sync on Android & Web",
      "Native M-Pesa & Tigo Pesa reconciliation",
    ],
  },
  {
    id: "uaut-connect",
    number: "002",
    title: "UAUT Connect",
    client: "United African University of Tanzania (Kigamboni, Dar es Salaam)",
    category: "Education",
    year: "2026",
    featured: true,
    liveUrl: "https://www.uautconnect.com/",
    image:
      "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497518/uautconnect.png",
    secondaryImage:
      "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497516/2uautconnect.png",
    summary:
      "Official modern campus and admissions portal for UAUT (Kibada, Kigamboni) — online student application workflow, degree & diploma entry eligibility checker, OSIM guidance, campus life news and ambassador referral system engineered with Next.js and high-speed local caching.",
    tags: ["Next.js", "Campus Portal", "Education", "Admissions"],
    highlights: [
      "Interactive degree & diploma eligibility checker",
      "Online student admissions & ambassador referral flow",
      "High-speed local edge caching for mobile networks",
    ],
  },
  {
    id: "nike-tz",
    number: "003",
    title: "Nike TZ Store",
    client: "Nike TZ / Sneaker Vault Dar",
    category: "E-commerce",
    year: "2026",
    featured: true,
    liveUrl: "https://niketz.vercel.app/",
    image:
      "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497526/niketz_web.png",
    summary:
      "High-performance online sneaker store in Tanzania — live inventory catalog, multi-category footwear, mobile money checkout simulation, customer review loop and lightning-fast product filtering.",
    tags: ["E-commerce", "Next.js", "Streetwear", "Sneakers"],
    highlights: [
      "Live size & category inventory filtering",
      "Mobile money checkout experience",
      "Verified customer review loop",
    ],
  },
  {
    id: "mwijay-portfolio",
    number: "004",
    title: "Mwijay Portfolio",
    client: "David Mwijage (Founder & Lead Architect)",
    category: "Personal Portfolio",
    year: "2026",
    featured: true,
    liveUrl: "https://mwijayportfolio.vercel.app/",
    image:
      "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497566/mwijayportfolio.png",
    summary:
      'Personal portfolio of David Mwijage — "Based in Kongowe, Dreaming Global". Showcasing AI application architecture, automated systems, full-stack systems and the digital landscape of 2026.',
    tags: ["Portfolio", "AI Architecture", "Next.js", "Lead Architect"],
    highlights: [
      "AI application & automation showcase",
      "Editorial motion & system case studies",
      "Direct architecture consultation flow",
    ],
  },
  {
    id: "aymi-africa",
    number: "005",
    title: "AYMI Africa Hub",
    client: "AYMI Africa",
    category: "Non-profit",
    year: "2026",
    featured: true,
    liveUrl: "https://www.aymiafrica.org/",
    image:
      "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497521/aymi.png",
    summary:
      "Pan-African youth movement hub — programs directory, Scholar Smart movement, NILINDE campaign and dialogue platforms, with membership signup and AI-assisted leadership prompts.",
    tags: ["Next.js", "Membership", "Non-profit", "AI"],
    highlights: [
      "Scholar Smart & NILINDE campaign hubs",
      "Automated pan-African membership intake",
      "AI-assisted youth leadership prompts",
    ],
  },
  {
    id: "volta-rentals",
    number: "006",
    title: "Volta Rentals",
    client: "Volta Rentals Tanzania",
    category: "Web Platform",
    year: "2026",
    featured: true,
    liveUrl: "https://volta-rentals.vercel.app/",
    image:
      "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497522/voltarentals.png",
    summary:
      "Elite car-rental platform — live fleet registry (SUV, sedan, van, luxury), secure booking flow and a trip calculator that prices Dar→Arusha missions with fuel, chauffeur and extra-KM logic.",
    tags: ["Next.js", "Booking", "Registry", "Fleet"],
    highlights: [
      "Live fleet registry across SUV, sedan & van classes",
      "Dar-to-Arusha trip & chauffeur cost calculator",
      "Instant booking confirmation workflow",
    ],
  },
  {
    id: "bongo-foodie",
    number: "007",
    title: "Bongo Foodie",
    client: "Bongo Foodie",
    category: "Food & Ordering",
    year: "2026",
    liveUrl: "https://bongofoodie.vercel.app/",
    image:
      "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497525/bongofoodie.png",
    summary:
      "Authentic Swahili gastronomy, spiced by Chef AI — menu browsing by ingredient, price and rating, promotional campaigns, daily trivia and a conversational chef assistant.",
    tags: ["Food-tech", "AI", "Ordering", "Kiswahili"],
    highlights: [
      "Conversational Swahili Chef AI assistant",
      "Ingredient, price & rating menu filters",
      "Daily culinary trivia & promo campaigns",
    ],
  },
  {
    id: "mwijay-studio",
    number: "008",
    title: "Mwijay Studio",
    client: "Mwijay Davie (previous brand)",
    category: "Studio",
    year: "2025",
    liveUrl: "https://mwijay-studio.vercel.app/",
    image:
      "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497523/mwijaystudio.png",
    summary:
      "The studio that became Altraware — bold brand identities, web experiences and free AI tools (prompts, lyrics, brand names). Selected work includes Aymi Africa, Audenic, Bongo Foodie, FaidaHQ and more.",
    tags: ["Branding", "Web", "AI Tools", "Portfolio"],
    highlights: [
      "Foundational creative studio brand",
      "Free AI prompt & brand naming utilities",
      "Showcase of early flagship client builds",
    ],
  },
  {
    id: "audenic",
    number: "009",
    title: "Audenic Audio Labs",
    client: "Audenic",
    category: "E-commerce",
    year: "2026",
    liveUrl: "https://audenic.vercel.app/",
    image:
      "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497524/audenic.png",
    summary:
      "Hand-tuned audio e-commerce — Dar es Salaam studio headphones & buds with product stories, reviews, warranty messaging and the Auden AI assistant in Kiswahili & English.",
    tags: ["E-commerce", "AI Assistant", "Audio", "SW/EN"],
    highlights: [
      "Bilingual Auden AI product guide (SW/EN)",
      "Editorial sound-lab product storytelling",
      "Warranty & local Dar delivery flow",
    ],
  },
  {
    id: "shule-altra",
    number: "010",
    title: "ShuleAltra Pro",
    client: "ShuleDirect / Schools",
    category: "Business System",
    year: "2026",
    liveUrl: "https://shule-direct-pro.vercel.app/",
    image:
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=900&auto=format&fit=crop",
    summary:
      "NECTA-compliant school management node — CSEE/FTNA academic matrices, ClickPesa revenue hub, Beem SMS, PDPA 2022 data sovereignty, hostel & fleet modules and Gemini-powered narrative reports.",
    tags: ["Education", "NECTA", "ClickPesa", "AI"],
    highlights: [
      "NECTA CSEE & FTNA grading matrices",
      "ClickPesa fees hub & Beem SMS parent alerts",
      "PDPA 2022 compliant data sovereignty",
    ],
  },
  {
    id: "caretrack",
    number: "011",
    title: "CareTrack",
    client: "Altraware Platforms",
    category: "Business System",
    year: "2026",
    liveUrl: "https://caretrack-six.vercel.app/dashboard",
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=900&auto=format&fit=crop",
    secondaryImage:
      "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791639277/Screenshot_2026-10-03_130847.png",
    summary:
      "Children's home & care centre management — secure child profiles, staff assignments, role-based access, professional report generation and guardian communication for care centres.",
    tags: ["Care Centres", "RBAC", "Reports", "Flutter-ready"],
    highlights: [
      "One-tap attendance with guardian SMS",
      "Encrypted child health, meal & caregiver logs",
      "M-Pesa fee tracking & automatic receipts",
    ],
  },
];

export const SERVICES = [
  {
    id: "websites",
    number: "01",
    title: "Websites",
    subtitle: "Fast, mobile-first sites in Kiswahili & English",
    description:
      "Be found. Be contacted. Be trusted. We build landing pages to full business sites with booking, ordering, catalogues and WhatsApp integration — designed for mobile users and performance on varied connections.",
    tags: ["SEO", "BOOKING", "M-PESA"],
    startingPriceTzs: 350000,
    timeline: "1–2 weeks",
    pillars: [
      {
        title: "Performance-first",
        detail:
          "Image optimisation, caching, and performance checks tailored to the project.",
        metric: "Mobile performance",
      },
      {
        title: "Found on Google",
        detail:
          "Search Engine Optimization, Google Business, and Maps indexing.",
        metric: "Search visibility",
      },
      {
        title: "Built to convert",
        detail:
          "Click-to-WhatsApp, automated quote estimators, and inquiry forms.",
        metric: "Clear enquiries",
      },
    ],
    images: [
      {
        src: "/images/web-development-photo.webp",
        caption: "Website code on a developer’s laptop",
      },
      {
        src: "/images/web-design-photo.webp",
        caption: "Hand-drawn website wireframe on paper",
      },
    ],
  },
  {
    id: "apps",
    number: "02",
    title: "Apps",
    subtitle: "Web & mobile apps shaped around how you work",
    description:
      "Operations, customer and offline-first apps — digitise the clipboard, put your business in your customer's pocket, and keep working when the network drops. Includes Flutter builds like the FaidaHQ companion app.",
    tags: ["ANDROID", "iOS", "PWA", "FLUTTER"],
    startingPriceTzs: 800000,
    timeline: "3–6 weeks",
    pillars: [
      {
        title: "Operations apps",
        detail:
          "Orders, deliveries, field teams, and approvals — digitise paper notebooks.",
        metric: "Paperless operations",
      },
      {
        title: "Customer apps",
        detail:
          "Booking, loyalty, ordering, and catalogs. Your brand in your customer's pocket.",
        metric: "Android & iOS ready",
      },
      {
        title: "Offline-first engineering",
        detail:
          "Work without internet, sync automatically when connected. Built for real connectivity.",
        metric: "Offline-ready options",
      },
    ],
    images: [
      {
        src: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=900&auto=format&fit=crop",
        caption: "Mobile-first app screens",
      },
      {
        src: "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791639306/Screenshot_2026-10-01_160124.png",
        caption: "Mobile-first app screen — Zion Church App",
      },
    ],
  },
  {
    id: "systems",
    number: "03",
    title: "Business systems",
    subtitle: "Purpose-built platforms: Faida POS · CareTrack · ShuleDirect Pro",
    description:
      "Purpose-built platforms that run your whole operation — sales, stock, attendance, fees and guardian communication — designed for limited connectivity and real compliance (PDPA 2022, NECTA).",
    tags: ["FAIDA POS", "CARETRACK", "SHULE DIRECT"],
    startingPriceTzs: 1200000,
    timeline: "6–10 weeks",
    pillars: [
      {
        title: "Faida POS",
        detail:
          "Offline sales, stock alarms, staff tracking, and instant thermal receipts.",
        metric: "Retail & supermarket ready",
      },
      {
        title: "CareTrack",
        detail:
          "Attendance, health records, caregiver notes & guardian updates with privacy by design.",
        metric: "Care centres & clinics",
      },
      {
        title: "ShuleDirect Pro",
        detail:
          "NECTA-aligned school management, student grading matrices, and parent communication.",
        metric: "Automated student reports",
      },
    ],
    images: [
      {
        src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=900&auto=format&fit=crop",
        caption: "Analytics that owners read",
      },
      {
        src: "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791639444/Be_the_Website_They_Remember.png",
        caption: "Be the Website They Remember",
      },
    ],
  },
];

export const TECH_STACK = [
  {
    name: "Next.js 16",
    desc: "React Server Components, streaming & edge rendering for instant loads.",
    meta: "app router · ISR · edge",
  },
  {
    name: "TypeScript",
    desc: "Type-safe code that catches bugs before your customers ever see them.",
    meta: "strict mode · zero any",
  },
  {
    name: "Tailwind CSS",
    desc: "Design systems that stay consistent from landing page to dashboard.",
    meta: "design tokens · a11y",
  },
  {
    name: "GSAP Motion",
    desc: "Editorial scroll stories and fluid 60fps micro-interactions.",
    meta: "scrolltrigger · 60fps",
  },
  {
    name: "PostgreSQL + Prisma",
    desc: "Reliable data with encrypted backups. Your records, safe and yours.",
    meta: "encrypted · audited",
  },
  {
    name: "M-Pesa API + SMS",
    desc: "Daraja STK push, C2B callbacks and SMS fallbacks when data drops.",
    meta: "daraja · vodacom · tigo",
  },
];

export const PROCESS_PHASES = [
  {
    number: "01",
    title: "Discovery & Scope",
    week: "WEEK 1",
    summary: "Written scope, fixed quote, and launch date agreed upfront.",
    deliverables: ["Scope map", "Written quote"],
    detail:
      "We map your workflow, users, offline needs, and payment flows in plain Kiswahili or English — delivering a clear written scope and fixed price before coding begins.",
  },
  {
    number: "02",
    title: "UI/UX Prototyping",
    week: "WEEK 1–2",
    summary: "Clickable prototypes tested on your phone before coding.",
    deliverables: ["Live prototype", "Design sign-off"],
    detail:
      "You test every screen on an actual smartphone over mobile data. Nothing moves into engineering until you sign off on how it feels.",
  },
  {
    number: "03",
    title: "Agile Engineering",
    week: "WEEK 2–6",
    summary: "Fast sprints with offline tests, device QA, and weekly demos.",
    deliverables: ["Weekly preview", "Staging link"],
    detail:
      "Every week you get a live staging link to inspect real progress — tested on budget Android devices and simulated 2G/offline conditions.",
  },
  {
    number: "04",
    title: "Launch & Training",
    week: "FINAL WEEK",
    summary: "Production rollout, team training, and 30-day hypercare.",
    deliverables: ["Production rollout", "Staff training"],
    detail:
      "On-site or video walkthrough training for your staff, illustrated PDF manuals, full repository & credential handover, and 30 days of close monitoring.",
  },
  {
    number: "05",
    title: "Care & Support",
    week: "LONG-TERM",
    summary: "Daily backups, security updates, and WhatsApp SLA from 99K/mo.",
    deliverables: ["Automated backups", "WhatsApp SLA"],
    detail:
      "Software that stays like a good jirani — automated daily database backups, security patches, uptime checks, and direct WhatsApp engineering support.",
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "Altraware didn't just build our website — they taught us to read our own numbers. Bookings doubled in three months.",
    author: "Sarah Kimaro",
    role: "Serene Salon & Spa · Masaki",
    initials: "S",
    image:
      "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791538374/b7c4862eb39d306e152686f8e0bad15a.jpg",
  },
  {
    quote:
      "CareTrack changed our mornings. Attendance takes minutes, and parents get an SMS the moment their child arrives.",
    author: "Joyce Mushi",
    role: "Director · Tumaini Care Centre",
    initials: "J",
  },
  {
    quote:
      "Fees collection used to take weeks of chasing. Now guardians pay by M-Pesa and receipts send themselves.",
    author: "Pastor Peter Lyimo",
    role: "Administrator · Grace Schools, Arusha",
    initials: "P",
  },
];

export const SECTORS = [
  {
    name: "Schools",
    detail: "Admissions, NECTA grading matrices, M-Pesa fees & parent SMS.",
    image:
      "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791639092/Smiling_Student_in_Bright_Classroom.png",
  },
  {
    name: "Retail",
    detail: "Offline-first POS, stock alerts, multi-branch sales & M-Pesa.",
    image:
      "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791638690/Smiling_Shopper_with_Blue_Braids.png",
  },
  {
    name: "NGOs & Care Centres",
    detail: "Child records, attendance, encrypted reports & donor portals.",
    image:
      "https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791638934/Donations_and_Volunteer_Teamwork.png",
  },
];

export const PACKAGES = {
  websites: [
    {
      "id": "web-starter",
      "name": "Web Starter",
      "audience": "Shops & New Ventures",
      "description": "A fast, credible business site built to turn visitors into WhatsApp inquiries and phone calls.",
      "priceTzs": 350000,
      "popular": false,
      "timeline": "5–7 days",
      "inheritsFrom": null,
      "fromPrice": false,
      "cta": "Start with Starter",
      "features": [
        "Clean, mobile-ready business website",
        "Direct WhatsApp & tap-to-call triggers",
        "Loads fast even on slow mobile data",
        ".co.tz or .com domain + 1-year hosting",
        "1 month post-launch support"
      ],
      "complimentary": [
        "Written fixed-price agreement",
        "50% to start · 50% on launch",
        "Hands-on team walkthrough",
        "Full code & domain handover"
      ]
    },
    {
      "id": "growth-site",
      "name": "Growth Business",
      "audience": "Growing Brands & Businesses",
      "description": "Multi-page showcase built to rank on Google Maps and convert visitors into paying clients.",
      "priceTzs": 550000,
      "popular": true,
      "timeline": "10–14 days",
      "inheritsFrom": "Everything in Starter, plus:",
      "fromPrice": false,
      "cta": "Book Growth Site",
      "features": [
        "Multi-page product & service galleries",
        "Google Business & local Maps visibility",
        "Custom business emails (info@company.co.tz)",
        "Easy dashboard to update text & photos",
        "Visitor analytics + 3 months priority support"
      ],
      "complimentary": [
        "Written fixed-price agreement",
        "50% to start · 50% on launch",
        "Hands-on team walkthrough",
        "Full code & domain handover"
      ]
    },
    {
      "id": "pro-portal",
      "name": "Pro Portal",
      "audience": "Institutions & High-Growth Teams",
      "description": "Custom web platform with client logins, bilingual switching, and online payment readiness.",
      "priceTzs": 750000,
      "popular": false,
      "timeline": "3–4 weeks",
      "inheritsFrom": "Everything in Growth, plus:",
      "fromPrice": true,
      "cta": "Discuss a Pro Portal",
      "features": [
        "Bespoke brand identity & custom UI",
        "English & Swahili bilingual switching",
        "Client login portal & saved inquiries",
        "Ready for M-Pesa, Airtel Money & cards",
        "6 months extended support & uptime SLA"
      ],
      "complimentary": [
        "Written fixed-price agreement",
        "50% to start · 50% on launch",
        "Hands-on team walkthrough",
        "Full code & domain handover"
      ]
    },
  ],
  systems: [
    {
      "id": "custom-app",
      "name": "Custom App",
      "audience": "Field Teams & Customers",
      "description": "A tailored app that helps your team serve customers and manage everyday work.",
      "priceTzs": 800000,
      "popular": false,
      "timeline": "3–6 weeks",
      "inheritsFrom": null,
      "fromPrice": true,
      "cta": "Discuss a Custom App",
      "features": [
        "Web or mobile app for your team",
        "Work offline and sync when connected",
        "Staff accounts and approvals",
        "Customer and staff notifications",
        "Prototype, training & code handover"
      ],
      "complimentary": [
        "Written fixed-price agreement",
        "50% to start · 50% on launch",
        "Hands-on team walkthrough",
        "Full code & domain handover"
      ]
    },
    {
      "id": "faida-pos",
      "name": "Faida POS & Retail OS",
      "audience": "Shops & Retail Teams",
      "description": "Bring sales, stock and daily reporting together in one practical retail system.",
      "priceTzs": 1200000,
      "popular": true,
      "timeline": "6–10 weeks",
      "inheritsFrom": null,
      "fromPrice": true,
      "cta": "Discuss Faida POS",
      "features": [
        "Quick checkout and customer receipts",
        "Record sales even when offline",
        "Track mobile money payments",
        "Stock alerts and daily sales reports",
        "Staff training and setup guidance"
      ],
      "complimentary": [
        "Written fixed-price agreement",
        "50% to start · 50% on launch",
        "Hands-on team walkthrough",
        "Full code & domain handover"
      ]
    },
    {
      "id": "caretrack-erp",
      "name": "CareTrack / ShuleAltra ERP",
      "audience": "Schools & Care Centres",
      "description": "Keep records, attendance and communication organised for the people you serve.",
      "priceTzs": 3000000,
      "popular": false,
      "timeline": "Timeline agreed after scoping",
      "inheritsFrom": null,
      "fromPrice": true,
      "cta": "Discuss your system",
      "features": [
        "Secure records and staff access",
        "Attendance and guardian updates",
        "Fee tracking and receipts",
        "Reports for your organisation",
        "Deployment and staff training"
      ],
      "complimentary": [
        "Written fixed-price agreement",
        "50% to start · 50% on launch",
        "Hands-on team walkthrough",
        "Full code & domain handover"
      ]
    },
  ],
};

export const ESTIMATOR_BASES = [
  { id: "website", label: "Website", baseTzs: 350000, weeks: "1–2 weeks" },
  {
    id: "app",
    label: "Web / Mobile App",
    baseTzs: 800000,
    weeks: "3–6 weeks",
  },
  {
    id: "system",
    label: "Business System",
    baseTzs: 1200000,
    weeks: "6–10 weeks",
  },
];

export const ESTIMATOR_FEATURES = [
  { id: "payments", label: "Accept M-Pesa payments", addTzs: 350000 },
  { id: "bilingual", label: "English & Swahili", addTzs: 200000 },
  { id: "booking", label: "Bookings & orders", addTzs: 350000 },
  { id: "offline", label: "Work offline and sync later", addTzs: 450000 },
  { id: "notifications", label: "SMS & WhatsApp updates", addTzs: 250000 },
  { id: "training", label: "Team training & guides", addTzs: 200000 },
];

export const SUPPORT_PLANS = [
  {
    id: "essential",
    name: "ESSENTIAL SUPPORT",
    priceTzs: 99000,
    priceLabel: "TSh 99K/mo",
    popular: false,
    features: [
      "Hosting, SSL & daily backups",
      "Security patches & monitoring",
      "Direct WhatsApp engineering support (48h)",
    ],
  },
  {
    id: "growth",
    name: "GROWTH SUPPORT",
    priceTzs: 249000,
    priceLabel: "TSh 249K/mo",
    popular: true,
    features: [
      "Everything in Essential Support",
      "4 content & design updates per month",
      "Monthly visitor analytics & speed report",
      "Priority WhatsApp channel (12h SLA)",
    ],
  },
  {
    id: "partner",
    name: "PARTNER SLA",
    priceTzs: null,
    priceLabel: "Custom",
    popular: false,
    features: [
      "Dedicated monthly engineering hours",
      "Feature roadmap & custom enhancements",
      "Regular staff retraining sessions",
    ],
  },
];

export const FAQS = [
  {
    q: "How much does a website cost with Altraware?",
    a: "Our Web Starter is TSh 350,000 (delivered in 1–2 weeks), Growth Business is TSh 550,000 (delivered in 2 weeks), and Pro Web Portal is TSh 750,000. Custom operational apps start from TSh 800,000 (3–5 weeks) and turnkey business systems like Faida POS from TSh 1,200,000. Every project has a written agreement, clear deliverables, and no hidden surprises.",
  },
  {
    q: "Do your apps and systems work without internet?",
    a: "Yes. Faida POS and our custom operational systems are built offline-first. Your staff can sell, record transactions, and check stock with zero internet bundles. Data is safely stored on the device and syncs automatically whenever connected.",
  },
  {
    q: "What are your delivery timelines?",
    a: "Websites are delivered in 1 to 2 weeks (or express in 1 week). Web applications start at 4 weeks, native Flutter mobile apps at 4 to 6 weeks, and full-scale business ERPs/systems at approximately 6 to 10 weeks.",
  },
  {
    q: "Do you train our staff on how to use the systems?",
    a: "Yes. Every system includes hands-on team training (either on-site at your premises or via interactive video), along with illustrated PDF manuals and video walkthroughs that your team can rewatch anytime.",
  },
  {
    q: "Who owns the source code and data?",
    a: "You do. Full handover of code repositories, credentials, databases, and assets upon project completion, verified under our written agreement. Zero vendor lock-in.",
  },
];

export const POS_DEMO_ITEMS = [
  {
    id: "chai",
    nameSw: "Chai ya Maziwa",
    nameEn: "Spiced Milk Tea",
    priceTzs: 1500,
    stock: 42,
  },
  {
    id: "mandazi",
    nameSw: "Mandazi (3)",
    nameEn: "Mandazi Pack (3)",
    priceTzs: 1000,
    stock: 28,
  },
  {
    id: "chapati",
    nameSw: "Chapati Maharage",
    nameEn: "Chapati & Beans",
    priceTzs: 3000,
    stock: 19,
  },
  {
    id: "pilau",
    nameSw: "Pilau Nyama",
    nameEn: "Beef Pilau",
    priceTzs: 5000,
    stock: 14,
  },
  {
    id: "soda",
    nameSw: "Soda Baridi",
    nameEn: "Chilled Soda",
    priceTzs: 2000,
    stock: 64,
  },
  {
    id: "maji",
    nameSw: "Maji Dawa",
    nameEn: "Mineral Water",
    priceTzs: 1000,
    stock: 80,
  },
];

export const CARETRACK_DEMO_RECORDS = [
  {
    id: "CT-101",
    childName: "Amina Juma",
    age: "6 yrs",
    room: "Mlimani Room",
    guardian: "Zainabu Juma",
    guardianPhone: "+255 713 ••• 412",
    status: "Present" as const,
    feeStatus: "Paid · M-Pesa",
    mealNote: "Breakfast & lunch logged",
    lastSms: "08:04 EAT · Arrival SMS sent",
  },
  {
    id: "CT-102",
    childName: "Baraka Mwamba",
    age: "8 yrs",
    room: "Kilima Room",
    guardian: "Joseph Mwamba",
    guardianPhone: "+255 754 ••• 890",
    status: "Present" as const,
    feeStatus: "Paid · M-Pesa",
    mealNote: "Morning porridge logged",
    lastSms: "07:52 EAT · Arrival SMS sent",
  },
  {
    id: "CT-103",
    childName: "Neema Hassan",
    age: "5 yrs",
    room: "Mlimani Room",
    guardian: "Halima Hassan",
    guardianPhone: "+255 784 ••• 105",
    status: "Pending" as const,
    feeStatus: "Due · TSh 45,000",
    mealNote: "Awaiting check-in",
    lastSms: "Not sent yet",
  },
  {
    id: "CT-104",
    childName: "Emanuel Kileo",
    age: "7 yrs",
    room: "Kilima Room",
    guardian: "Grace Kileo",
    guardianPhone: "+255 762 ••• 334",
    status: "Checked Out" as const,
    feeStatus: "Paid · M-Pesa",
    mealNote: "Full day meals + health check OK",
    lastSms: "15:40 EAT · Pickup SMS sent",
  },
];
