import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <InfoPage title="Terms of Service" eyebrow="Please read">
      <p>
        By accessing VIPVideoZoneBD, you agree to these terms. If you do not agree, please
        do not use the site.
      </p>
      <h2 className="font-display text-lg font-bold text-white">Content &amp; licensing</h2>
      <p>
        All movies, series, posters and download links are provided from authorized
        external hosting services as entered by our administrators. You may view and
        download content for personal, non-commercial use only. Redistributing,
        re-uploading or commercially exploiting any content from this site is prohibited.
      </p>
      <h2 className="font-display text-lg font-bold text-white">External links</h2>
      <p>
        Playback and downloads redirect to external hosts. We are not responsible for the
        availability, speed, terms or content policies of those third-party services.
        Availability of a title may change without notice.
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
