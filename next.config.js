/** @type {import('next').NextConfig} */
const nextConfig = {
  /**
   * Cloudflare Pages (Direct Upload) serves static files only, so the whole app
   * is exported as plain HTML/CSS/JS. Supabase is called from the browser with
   * the public anon key and every rule is enforced by Row Level Security.
   */
  output: "export",

  /** /movie/<slug>/ → /movie/index.html — required by the "_redirects" rewrites. */
  trailingSlash: true,

  /** No Next.js image optimizer on a static host. */
  images: {
    unoptimized: true,
  },

  /**
   * Static export cannot run middleware, Server Actions or server-side auth,
   * therefore all data access is client-side (see lib/data.ts, lib/admin-*.ts).
   */
  reactStrictMode: true,

  /** Keep the exported build deterministic for zipping + uploading. */
  generateEtags: false,
  poweredByHeader: false,
};

module.exports = nextConfig;
