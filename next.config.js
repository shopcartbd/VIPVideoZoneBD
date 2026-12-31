/** @type {import('next').NextConfig} */
const nextConfig = {
  /**
   * Server-rendered on Vercel so TMDB data can be fetched with the secret
   * TMDB_READ_ACCESS_TOKEN (never exposed to the browser) and cached with
   * ISR. Admin/catalog reads still happen client-side via Supabase + RLS.
   * NOTE: this replaces the old static export — the Cloudflare Pages
   * direct-upload flow no longer applies to this build.
   */

  /** /movie/<slug>/ style URLs are kept via the rewrites below. */
  trailingSlash: true,

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "image.tmdb.org", pathname: "/t/p/**" },
    ],
  },

  reactStrictMode: true,
  poweredByHeader: false,

  /**
   * Legacy detail shells read the slug from the URL client-side
   * (see lib/use-async.ts usePathParam), so pretty URLs rewrite to them.
   */
  async rewrites() {
    return [
      { source: "/movie/:slug", destination: "/movie/" },
      { source: "/series/:slug", destination: "/series/" },
      { source: "/download/movie/:slug", destination: "/download/movie/" },
      { source: "/download/episode/:slug", destination: "/download/episode/" },
    ];
  },
};

module.exports = nextConfig;
