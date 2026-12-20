import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { PageHeading } from "@/components/page-heading";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about sizing, custom requests or an order? Get in touch with Kawayan Indigo.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-12 pb-24 md:px-12 md:pt-16">
      <PageHeading title="Contact" />

      <div className="mt-10 grid gap-14 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] md:gap-16">
        <div>
          <p className="max-w-[46ch] text-[clamp(1.25rem,2.4vw,1.625rem)] leading-snug text-bone">
            Unsure about sizing or measurements? Get in touch before you order. Every pair is made for you, so it&apos;s
            worth getting right.
          </p>
          <div className="mt-10">
            {site.email ? (
              <ContactForm to={site.email} />
            ) : (
              <p className="text-lg text-[#ddd8c8]">
                The quickest way to reach us is a message on{" "}
                <a href={site.instagram} className="text-bone underline underline-offset-4">
                  Instagram
                </a>
                .
              </p>
            )}
          </div>
        </div>

        <aside className="space-y-8 border-t border-rule pt-8 md:border-t-0 md:border-l md:pt-0 md:pl-10">
          {site.email && (
            <div>
              <h2 className="font-label text-sm font-semibold text-muted">Email</h2>
              <a href={`mailto:${site.email}`} className="mt-2 inline-block text-lg break-all hover:text-white">
                {site.email}
              </a>
            </div>
          )}
          <div>
            <h2 className="font-label text-sm font-semibold text-muted">Instagram</h2>
            <a href={site.instagram} className="mt-2 inline-block text-lg hover:text-white">
              {site.instagramHandle}
            </a>
          </div>
          <div>
            <h2 className="font-label text-sm font-semibold text-muted">Before you order</h2>
            <p className="mt-2 text-base leading-relaxed text-[#ddd8c8]">
              Every piece is made to order, so returns aren&apos;t accepted once production starts. Orders can be
              cancelled within 24 hours if work hasn&apos;t started.{" "}
              <Link href="/policies/refund-policy" className="text-bone underline decoration-rule underline-offset-4">
                Refund policy
              </Link>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
