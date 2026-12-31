"use client";

import { Play } from "lucide-react";

/** Scrolls to the player and asks it to start playback. */
export function WatchNowButton({ label = "Watch Now" }: { label?: string }) {
  function handleClick() {
    const target = document.getElementById("player");
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => {
      window.dispatchEvent(new Event("vip:play"));
    }, 400);
  }

  return (
    <button type="button" onClick={handleClick} className="btn-primary">
      <Play className="h-4 w-4 fill-current" /> {label}
    </button>
  );
}
