import type { Metadata, Viewport } from "next";
import { MobileTabBar } from "@/components/mobile-tab-bar";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { BackToTop } from "@/components/back-to-top";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://vip-video-zone-bd.vercel.app";
const supabaseOrigin = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL
      ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin
      : null;
  } catch {
    return null;
  }
})();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "VIPVideoZoneBD — Discover Movies & Series",
    template: "%s | VIPVideoZoneBD",
  },
  description:
    "Discover trending, popular, Bangla and Hindi movies and series on VIPVideoZoneBD — posters, ratings, trailers and where to watch legally in Bangladesh.",
  keywords: ["VIPVideoZoneBD", "movies", "series", "Bangla movies", "Hindi movies", "trailers", "where to watch"],
  applicationName: "VIPVideoZoneBD",
  manifest: "/manifest.webmanifest",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "VIPVideoZoneBD",
    title: "VIPVideoZoneBD — Discover Movies & Series",
    description: "Posters, ratings, trailers and where to watch — Bangla, Hindi and international titles.",
    url: siteUrl,
    locale: "en_BD",
  },
  twitter: {
    card: "summary_large_image",
    title: "VIPVideoZoneBD — Discover Movies & Series",
    description: "Posters, ratings, trailers and where to watch — Bangla, Hindi and international titles.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0A0B0E",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* First data call happens as soon as JS boots — warm the connection now. */}
        <link rel="preconnect" href="https://image.tmdb.org" crossOrigin="anonymous" />
        {supabaseOrigin && (
          <>
            <link rel="preconnect" href={supabaseOrigin} crossOrigin="anonymous" />
            <link rel="dns-prefetch" href={supabaseOrigin} />
          </>
        )}
      </head>
      <body className="flex min-h-screen flex-col bg-ink-950 font-sans text-neutral-200 antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-btn focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink-950"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <MobileTabBar />
        <BackToTop />
      </body>
    </html>
  );
}
