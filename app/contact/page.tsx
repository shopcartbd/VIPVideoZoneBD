import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact VIPVideoZoneBD about a title, a correction, or a copyright request.",
};

export default function ContactPage() {
  return (
    <InfoPage title="Contact Us" eyebrow="Get in touch">
      <p>
        Have a question about a title, a correction, or a copyright request? Reach out
        and we&apos;ll get back to you as soon as we can.
      </p>
      <div className="rounded-card border border-gold-500/25 bg-gold-500/10 p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-gold-400">Email</p>
        <a
          href="mailto:support@vipvideozonebd.com"
          className="mt-2 inline-flex items-center gap-2 font-semibold text-white transition-colors hover:text-white"
        >
          <Mail className="h-4 w-4 text-gold-400" />
          support@vipvideozonebd.com
        </a>
      </div>
      <p className="text-xs text-neutral-500">
        Please include the title and the page link on this site so we can find it quickly.
      </p>
    </InfoPage>
  );
}
