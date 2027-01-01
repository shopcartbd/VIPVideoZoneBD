import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms for using VIPVideoZoneBD, a movie and series discovery site.",
};

export default function TermsPage() {
  return (
    <InfoPage title="Terms of Service" eyebrow="Please read">
      <p>
        By accessing VIPVideoZoneBD, you agree to these terms. If you do not agree, please
        do not use the site.
      </p>
      <h2 className="font-display text-lg font-bold text-white">What this site provides</h2>
      <p>
        VIPVideoZoneBD is a discovery and information service: posters, metadata, ratings,
        trailers and where-to-watch information supplied by TMDB, JustWatch and YouTube.
        We do not host, stream or offer downloads of movies or series. All titles, artwork
        and trademarks belong to their respective owners.
      </p>
      <h2 className="font-display text-lg font-bold text-white">External services</h2>
      <p>
        Where-to-watch links and trailers lead to third-party services. We are not
        responsible for the availability, pricing, terms or content policies of those
        services, and availability of a title may change without notice.
      </p>
      <h2 className="font-display text-lg font-bold text-white">Acceptable use</h2>
      <p>
        Do not attempt to interfere with the site&apos;s operation, bypass access controls,
        or use automated tools to scrape catalog data. We may update these terms at any
        time; continued use means you accept the revised terms.
      </p>
    </InfoPage>
  );
}
