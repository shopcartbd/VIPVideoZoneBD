/**
 * Shared helpers for external video sources, safe links and display metadata.
 * VIPVideoZoneBD never hosts video files — all media comes from external URLs
 * entered by an admin in the admin panel.
 */

export type VideoSource =
  | { kind: "embed"; provider: "YouTube" | "Vimeo" | "Dailymotion"; embedUrl: string; originalUrl: string }
  | { kind: "hls"; src: string }
  | { kind: "file"; src: string };

export const APPROVED_EMBED_PROVIDERS = [
  "YouTube (youtube.com / youtu.be)",
  "Vimeo (vimeo.com)",
  "Dailymotion (dailymotion.com / dai.ly)",
] as const;

export function isSafeHttpUrl(value?: string | null): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function getYouTubeId(host: string, pathname: string, searchParams: URLSearchParams): string | null {
  const cleanHost = host.replace(/^www\./, "");
  if (cleanHost === "youtu.be") {
    const id = pathname.split("/").filter(Boolean)[0];
    return id && /^[\w-]{6,}$/.test(id) ? id : null;
  }
  if (["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(cleanHost)) {
    const v = searchParams.get("v");
    if (v && /^[\w-]{6,}$/.test(v)) return v;
    const parts = pathname.split("/").filter(Boolean);
    const marker = parts.findIndex((p) => ["embed", "shorts", "live", "v"].includes(p));
    if (marker >= 0 && parts[marker + 1] && /^[\w-]{6,}$/.test(parts[marker + 1])) {
      return parts[marker + 1];
    }
  }
  return null;
}

function getVimeoId(pathname: string): string | null {
  const parts = pathname.split("/").filter(Boolean);
  const candidate = parts[0] === "video" ? parts[1] : parts[0];
  return candidate && /^\d{5,}$/.test(candidate) ? candidate : null;
}

function getDailymotionId(pathname: string): string | null {
  const parts = pathname.split("/").filter(Boolean);
  const idx = parts.findIndex((p) => ["video", "embed"].includes(p));
  const candidate = idx >= 0 ? parts[idx + 1] : parts[0];
  return candidate && /^[a-zA-Z0-9]{5,}$/.test(candidate?.split("_")[0] ?? "") ? candidate : null;
}

/** Parse an external URL into an approved embed, an HLS stream or a direct video file. */
export function parseVideoSource(url?: string | null): VideoSource | null {
  if (!isSafeHttpUrl(url)) return null;
  const parsed = new URL(url);
  const host = parsed.hostname.toLowerCase();
  const cleanHost = host.replace(/^www\./, "");
  const pathname = parsed.pathname;

  const youtubeId = getYouTubeId(host, pathname, parsed.searchParams);
  if (youtubeId) {
    return {
      kind: "embed",
      provider: "YouTube",
      embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`,
      originalUrl: url,
    };
  }

  if (cleanHost === "vimeo.com" || cleanHost === "player.vimeo.com") {
    const id = getVimeoId(pathname);
    if (id) {
      return {
        kind: "embed",
        provider: "Vimeo",
        embedUrl: `https://player.vimeo.com/video/${id}`,
        originalUrl: url,
      };
    }
  }

  if (cleanHost === "dailymotion.com" || cleanHost === "dai.ly") {
    const id = getDailymotionId(pathname);
    if (id) {
      return {
        kind: "embed",
        provider: "Dailymotion",
        embedUrl: `https://www.dailymotion.com/embed/video/${id}`,
        originalUrl: url,
      };
    }
  }

  if (pathname.toLowerCase().endsWith(".m3u8")) {
    return { kind: "hls", src: url };
  }

  // Direct MP4 / WebM / Ogg / M4V (or a signed CDN URL without a known extension).
  return { kind: "file", src: url };
}

/** Render a comma-separated genre / tag list as chips. */
export function splitTags(value?: string | null): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function formatFileSize(value?: string | null): string | null {
  return value?.trim() || null;
}

/** Deterministic cinematic SVG poster used only when no poster_url is set. */
export function fallbackPoster(title: string, seed = 0): string {
  const palettes = [
    ["#3a0e1a", "#dc2638", "#f6d68a"],
    ["#101d33", "#2563eb", "#e5ab3c"],
    ["#231033", "#9333ea", "#f6d68a"],
    ["#0d2a24", "#059669", "#eec266"],
    ["#2b1a0b", "#d97706", "#fde68a"],
    ["#1a1526", "#e11d48", "#fcd34d"],
  ];
  const [dark, mid, accent] = palettes[Math.abs(seed) % palettes.length];
  const safeTitle = title
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
  const words = safeTitle.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > 16 && current) {
      lines.push(current);
      current = word;
    } else {
      current = (current + " " + word).trim();
    }
    if (lines.length === 3) break;
  }
  if (current && lines.length < 3) lines.push(current);
  const tspans = lines
    .map((line, i) => `<tspan x="300" y="${330 + i * 42}">${line}</tspan>`)
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${dark}"/>
      <stop offset="0.6" stop-color="#0f1015"/>
      <stop offset="1" stop-color="${mid}" stop-opacity="0.55"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.75" cy="0.22" r="0.7">
      <stop offset="0" stop-color="${mid}" stop-opacity="0.65"/>
      <stop offset="1" stop-color="${dark}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="600" height="900" fill="url(#bg)"/>
  <rect width="600" height="900" fill="url(#glow)"/>
  <circle cx="470" cy="180" r="150" fill="${accent}" opacity="0.08"/>
  <path d="M0 660 L600 520 L600 900 L0 900 Z" fill="#08080b" opacity="0.5"/>
  <line x1="48" y1="270" x2="160" y2="270" stroke="${accent}" stroke-width="5"/>
  <text x="48" y="248" fill="${accent}" font-family="system-ui,sans-serif" font-size="20" font-weight="700" letter-spacing="6">VIPVIDEOZONEBD</text>
  <text x="300" y="330" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="40" font-weight="800" letter-spacing="1">${tspans}</text>
  <rect x="48" y="780" width="120" height="4" rx="2" fill="${mid}"/>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
