import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How VIPVideoZoneBD handles visitor information.",
};

export default function PrivacyPage() {
  return (
    <InfoPage title="Privacy Policy" eyebrow="Your data">
      <p>
        VIPVideoZoneBD is designed to be browsable without creating an account. We do not
        require visitors to sign in to browse titles or watch trailers.
      </p>
      <h2 className="font-display text-lg font-bold text-white">Information we collect</h2>
      <p>
        Basic technical information such as browser type, device type and pages visited
        may be processed to keep the site secure and improve performance. If you contact
        us by email, we use your message only to respond to your inquiry.
      </p>
      <h2 className="font-display text-lg font-bold text-white">External providers</h2>
      <p>
        Posters, title data and trailers are delivered by third-party providers such as
        TMDB and YouTube. When a trailer plays or an image loads, your browser connects
        directly to that provider, which may apply its own privacy practices and cookies.
      </p>
      <h2 className="font-display text-lg font-bold text-white">Cookies</h2>
      <p>
        Authentication cookies are only used for administrator sessions. We do not sell
        your personal information to third parties.
      </p>
    </InfoPage>
  );
}
