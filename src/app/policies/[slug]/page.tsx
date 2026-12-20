import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeading } from "@/components/page-heading";
import { Prose } from "@/components/prose";
import { getPolicy, getPolicyBody, policies } from "@/lib/policies";

export function generateStaticParams() {
  return policies.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/policies/[slug]">): Promise<Metadata> {
  const policy = getPolicy((await params).slug);
  if (!policy) return {};
  return { title: policy.title, alternates: { canonical: `/policies/${policy.slug}` } };
}

/** Params are read inside Suspense so every policy link shares one prefetched shell. */
export default function PolicyPage({ params }: PageProps<"/policies/[slug]">) {
  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-12 pb-24 md:px-12 md:pt-16">
      <Suspense fallback={<div aria-hidden className="h-[60vh]" />}>
        <PolicyView params={params} />
      </Suspense>
    </div>
  );
}

async function PolicyView({ params }: { params: PageProps<"/policies/[slug]">["params"] }) {
  const policy = getPolicy((await params).slug);
  if (!policy) notFound();
  const body = await getPolicyBody(policy.slug);

  return (
    <div className="md:grid md:grid-cols-[minmax(0,1fr)_14rem] md:gap-16">
      <div>
        <PageHeading
          eyebrow="Policies"
          title={policy.title}
          aside={policy.updated ? `Last updated ${policy.updated}` : undefined}
        />
        <div className="mt-10">
          <Prose markdown={body} />
        </div>
      </div>
      <nav aria-label="Policies" className="mt-16 border-t border-rule pt-6 md:mt-0 md:border-t-0 md:pt-0">
        <h2 className="font-label text-sm font-semibold text-muted">All policies</h2>
        <ul className="mt-4 space-y-2.5">
          {policies.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/policies/${p.slug}`}
                aria-current={p.slug === policy.slug ? "page" : undefined}
                className="hover:text-white aria-[current=page]:text-thread"
              >
                {p.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
