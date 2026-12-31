"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ExternalLink,
  Loader2,
  Maximize,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { APPROVED_EMBED_PROVIDERS, parseVideoSource } from "@/lib/utils";
import { PosterImage } from "./poster-image";

interface VideoPlayerProps {
  url?: string | null;
  title: string;
  poster?: string | null;
  seed?: number;
}

export function VideoPlayer({ url, title, poster, seed = 0 }: VideoPlayerProps) {
  const source = useMemo(() => parseVideoSource(url), [url]);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(source?.kind !== "embed");
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => {
    setError(null);
    setLoading(true);
    setReloadKey((key) => key + 1);
  }, []);

  // Attach hls.js for .m3u8 streams on browsers without native HLS (Chrome/Firefox).
  useEffect(() => {
    if (source?.kind !== "hls") return;
    const video = videoRef.current;
    if (!video) return;

    let hls: { destroy: () => void } | null = null;
    let cancelled = false;

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = source.src;
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const { default: Hls } = await import("hls.js");
        if (cancelled) return;
        if (Hls.isSupported()) {
          const instance = new Hls({ enableWorker: true });
          hls = instance;
          instance.on(Hls.Events.MANIFEST_PARSED, () => setLoading(false));
          instance.on(Hls.Events.ERROR, (_event, data) => {
            if (data.fatal) {
              setLoading(false);
              setError("The HLS stream could not be loaded. The external link may be offline or restricted.");
            }
          });
          instance.loadSource(source.src);
          instance.attachMedia(video);
        } else {
          setLoading(false);
          setError("This browser does not support HLS playback. Try Chrome, Firefox or Safari.");
        }
      } catch {
        setLoading(false);
        setError("HLS playback failed to initialize. Please try again.");
      }
    })();

    return () => {
      cancelled = true;
      hls?.destroy();
    };
  }, [source, reloadKey]);

  // "Watch Now" buttons dispatch this event after scrolling to the player.
  useEffect(() => {
    const onPlaySignal = () => {
      const video = videoRef.current;
      if (video) {
        video.play().catch(() => {
          // Browser blocked autoplay; native controls remain available.
        });
      }
    };
    window.addEventListener("vip:play", onPlaySignal);
    return () => window.removeEventListener("vip:play", onPlaySignal);
  }, []);

  function handleFullscreen() {
    const node = containerRef.current;
    if (!node) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      node.requestFullscreen?.().catch(() => {
        setError("Fullscreen is not available in this browser.");
      });
    }
  }

  if (!url) {
    return (
      <div className="relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-card border border-white/10 bg-ink-900 text-center">
        {poster && (
          <PosterImage
            src={poster}
            alt={title}
            seed={seed}
            className="absolute inset-0 h-full w-full object-cover opacity-25 blur-sm"
          />
        )}
        <div className="relative z-10 px-6">
          <AlertTriangle className="mx-auto h-9 w-9 text-gold-500" />
          <p className="mt-3 font-display text-lg font-bold text-white">Video coming soon</p>
          <p className="mt-1 text-sm text-neutral-400">
            No external video URL has been added for this title yet.
          </p>
        </div>
      </div>
    );
  }

  if (!source) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center rounded-card border border-crimson-500/30 bg-crimson-700/10 px-6 text-center">
        <AlertTriangle className="h-9 w-9 text-crimson-400" />
        <p className="mt-3 font-display text-lg font-bold text-white">Invalid video URL</p>
        <p className="mt-1 max-w-md text-sm text-neutral-300">
          This video link is missing or uses an unsupported format. Please try again later.
        </p>
        <p className="mt-3 text-xs text-neutral-500">
          Supported: external MP4 / WebM / M3U8 (HLS) and approved embeds:{" "}
          {APPROVED_EMBED_PROVIDERS.join(", ")}
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="group/player relative aspect-video w-full overflow-hidden rounded-card border border-white/10 bg-black shadow-2xl shadow-black/60"
    >
      {source.kind === "embed" ? (
        <iframe
          key={`${source.embedUrl}-${reloadKey}`}
          src={source.embedUrl}
          title={`${title} — ${source.provider} player`}
          className="h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <>
          <video
            key={reloadKey}
            ref={videoRef}
            src={source.kind === "file" ? source.src : undefined}
            poster={poster ?? undefined}
            controls
            playsInline
            preload="metadata"
            title={title}
            onWaiting={() => setLoading(true)}
            onPlaying={() => {
              setLoading(false);
              setError(null);
            }}
            onCanPlay={() => setLoading(false)}
            onLoadedMetadata={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setError(
                "This external video could not be played. The link may be expired, offline, or blocked by the host."
              );
            }}
            className="h-full w-full bg-black object-contain"
          />

          {loading && !error && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40">
              <Loader2 className="h-10 w-10 animate-spin text-gold-400" />
            </div>
          )}

          {/* Fullscreen shortcut layered above native controls */}
          <button
            type="button"
            onClick={handleFullscreen}
            aria-label="Toggle fullscreen"
            title="Fullscreen"
            className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-black/60 text-white opacity-0 backdrop-blur transition-all hover:border-gold-500/60 hover:bg-crimson-600 group-hover/player:opacity-100 focus:opacity-100"
          >
            <Maximize className="h-4 w-4" />
          </button>
        </>
      )}

      {error && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-ink-950/95 px-6 text-center">
          <AlertTriangle className="h-9 w-9 text-crimson-400" />
          <p className="mt-3 font-display text-base font-bold text-white sm:text-lg">
            Playback error
          </p>
          <p className="mt-1.5 max-w-md text-sm text-neutral-300">{error}</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={retry} className="btn-primary text-xs">
              <RotateCcw className="h-4 w-4" /> Retry
            </button>
            {isSafeDownload(url) && (
              <a
                href={url!}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost text-xs"
              >
                <ExternalLink className="h-4 w-4" /> Open source link
              </a>
            )}
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-[11px] text-neutral-500">
            <Volume2 className="h-3 w-3" /> Check your connection or try another browser.
          </p>
        </div>
      )}
    </div>
  );
}

function isSafeDownload(url?: string | null): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
