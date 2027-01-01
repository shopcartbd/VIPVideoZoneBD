import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = {
  title: "DMCA & Copyright",
  description: "Copyright policy and takedown requests for VIPVideoZoneBD.",
};

export default function DmcaPage() {
  return (
    <InfoPage title="DMCA & Copyright" eyebrow="Rights holders">
      <p>
        VIPVideoZoneBD is a discovery site. We do not host video files, and we do not
        provide streams or downloads of movies or series. Posters, metadata and ratings
        are supplied by TMDB, trailers play through YouTube, and where-to-watch
        information comes from JustWatch.
      </p>
      <h2 className="font-display text-lg font-bold text-white">Reporting an issue</h2>
      <p>
        If you are a rights holder and believe any content linked or displayed here
        infringes your rights, contact us through the{" "}
        <Link href="/contact" className="font-semibold text-white underline underline-offset-4">
          Contact page
        </Link>{" "}
        with the title, the page URL on this site, and proof of ownership. We review every
        request and remove or correct infringing material promptly.
      </p>
    </InfoPage>
  );
}
