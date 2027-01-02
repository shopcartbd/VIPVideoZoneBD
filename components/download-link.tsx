"use client";

import { useState } from "react";
import { ArrowRight, Download, ExternalLink } from "lucide-react";

interface DownloadLinkStepsProps {
  /** The real external file URL — opened on the second click. */
  downloadUrl: string;
  /** Sponsor direct link opened on the first click. Empty/null = no sponsor step. */
  adLink?: string | null;
  title: string;
}

/**
 * Two-step download gate.
 *
 * Click 1 opens the sponsor link in a new tab. Click 2 (after coming back to
 * this page) opens the actual file. When no sponsor link is configured the
 * button opens the file straight away, so the flow never dead-ends.
 *
 * Nothing here is faked: the second step is a real click by the visitor, the
 * sponsor tab is a plain `target="_blank"` link (never a pop-up the user did
 * not ask for), and no impression or click is simulated by the page.
 */
export function DownloadLinkSteps({ downloadUrl, adLink, title }: DownloadLinkStepsProps) {
  const [sponsorOpened, setSponsorOpened] = useState(false);
  const sponsorUrl = (adLink ?? "").trim();
  const withSponsor = sponsorUrl.length > 0;

  if (!withSponsor || sponsorOpened) {
    return (
      <div className="animate-fade-in">
        <a
          href={downloadUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold w-full justify-center text-sm"
          aria-label={`Download ${title} now`}
        >
          <Download className="h-4 w-4" />
          {withSponsor ? "Download now" : "Continue to Download"}
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        {withSponsor && (
          <p className="mt-2.5 text-center text-[11px] leading-relaxed text-neutral-500">
            Step 2 of 2 — the file opens in a new tab.
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <a
        href={sponsorUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => setSponsorOpened(true)}
        className="btn-gold w-full justify-center text-sm"
        aria-label={`Open the download page for ${title}`}
      >
        <Download className="h-4 w-4" /> Download
        <ArrowRight className="h-3.5 w-3.5" />
      </a>
      <p className="mt-2.5 text-center text-[11px] leading-relaxed text-neutral-500">
        Step 1 of 2 — our sponsor page opens in a new tab. Come back to this tab
        afterwards and press <span className="text-neutral-300">Download now</span>.
      </p>
    </div>
  );
}
