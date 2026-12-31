import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <InfoPage title="Contact Us" eyebrow="Get in touch">
      <p>
        Have a question about a title, a broken external video link, or a content
        request? Reach out to our team and we&apos;ll get back to you as soon as we can.
      </p>
      <div className="rounded-xl border border-gold-500/25 bg-gold-500/10 p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-gold-400">Email</p>
        <a
          href="mailto:support@vipvideozonebd.com"
          className="mt-2 inline-flex items-center gap-2 font-semibold text-white transition-colors hover:text-gold-300"
        >
          <Mail className="h-4 w-4 text-gold-400" />
          support@vipvideozonebd.com
        </a>
      </div>
      <p className="text-xs text-neutral-500">
        When reporting a playback issue, please include the movie or episode title, your
        device/browser and any error message you see.
      </p>
    </InfoPage>
  );
}
