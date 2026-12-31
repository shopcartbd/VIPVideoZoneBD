import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "VIPVideoZoneBD — Watch Movies & Series Online",
    template: "%s | VIPVideoZoneBD",
  },
  description:
    "Watch and download movies and series on VIPVideoZoneBD. HD streaming from external hosts, Bangla, Hindi and English titles, updated regularly.",
  keywords: ["VIPVideoZoneBD", "movies", "series", "Bangla movies", "HD streaming", "download"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-ink-950 text-neutral-100 antialiased">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
