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

export const metadata: Metadata = {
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
