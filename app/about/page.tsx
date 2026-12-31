import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <InfoPage title="About VIPVideoZoneBD" eyebrow="Who we are">
      <p>
        VIPVideoZoneBD is a Bangladeshi entertainment destination built to make movies and
        series easy to discover, stream and download. We bring together Bangla, Hindi and
        international titles across action, thriller, drama, comedy, romance and sci-fi.
      </p>
      <h2 className="font-display text-lg font-bold text-white">How streaming works</h2>
      <p>
        We do not upload or store video files on our own servers. Every video and download
        link is hosted on an authorized external hosting service and added by our
        administrators. Our player supports direct MP4/WebM files, HLS (M3U8) streams and
        approved embed providers such as YouTube, Vimeo and Dailymotion.
      </p>
      <h2 className="font-display text-lg font-bold text-white">Our goal</h2>
      <p>
        A fast, mobile-first viewing experience with clear information about quality, file
        size, language and release year — so you can pick the right title and enjoy it on
        any device.
      </p>
    </InfoPage>
  );
}
