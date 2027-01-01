import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "VIPVideoZoneBD helps viewers in Bangladesh discover Bangla, Hindi and international movies and series with posters, ratings, trailers and where to watch legally.",
};

export default function AboutPage() {
  return (
    <InfoPage title="About VIPVideoZoneBD" eyebrow="Who we are">
      <p>
        VIPVideoZoneBD is a movie and series discovery site for viewers in Bangladesh.
        Browse trending, popular, Bangla and Hindi titles with posters, ratings, cast
        information and trailers — then see where each title can be watched legally.
      </p>
      <h2 className="font-display text-lg font-bold text-white">What you will find here</h2>
      <p>
        Title data, posters and ratings come from TMDB, and streaming availability for
        Bangladesh comes from JustWatch. Trailers play through YouTube. We do not host
        video files, and this site does not provide movie streams or downloads.
      </p>
      <h2 className="font-display text-lg font-bold text-white">Our goal</h2>
      <p>
        A fast, mobile-first way to decide what to watch next: clear ratings, honest
        information, and direct links to the legal services that carry each title.
      </p>
    </InfoPage>
  );
}
