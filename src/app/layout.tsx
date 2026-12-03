import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import type { Metadata } from "next";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { SiteChrome } from "@/components/SiteChrome";
import { RouteCurtain } from "@/components/RouteCurtain";
import { SITE_URL, SITE_DESCRIPTION, SOCIAL_IMAGE } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  robots: process.env.VERCEL_ENV === "preview" ? { index: false, follow: false } : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  openGraph: { type: "website", siteName: "Altraware Technology", title: "Altraware Technology — Software studio in Dar es Salaam", description: SITE_DESCRIPTION, images: [{ url: SOCIAL_IMAGE, width: 1200, height: 630, alt: "Altraware Technology — websites, apps and business systems in Dar es Salaam" }] },
  twitter: { card: "summary_large_image", title: "Altraware Technology — Software studio in Dar es Salaam", description: SITE_DESCRIPTION, images: [SOCIAL_IMAGE] },
  title: {
    default: "Altraware Technology — Mizizi ya nyumbani. Ufundi wa dunia.",
    template: "%s · Altraware Technology",
  },
  description:
    "Rooted at home. Engineered for the world. Tanzanian software studio in Dar es Salaam designing fast websites, offline-first apps, and business systems.",
  icons: {
    icon: "/altraware-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="https://assets.uberdesigner.ai/melune/fonts/Involve-Regular.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <Providers>
          <RouteCurtain><SiteChrome>{children}</SiteChrome></RouteCurtain>
        </Providers>
      </body>
    </html>
  );
}
