"use client";

import { Field } from "@base-ui/react/field";
import { useState } from "react";
import { site } from "@/lib/site";

const action = process.env.NEXT_PUBLIC_NEWSLETTER_URL;

/**
 * Email signup in the footer, posted straight to the mailing list service. Until that service's
 * address is set, subscribing says signups aren't open yet instead of pretending to work.
 */
export function Newsletter() {
  const [error, setError] = useState("");
  const [closed, setClosed] = useState(false);

  function check(e: React.FormEvent<HTMLFormElement>) {
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    const valid = /^\S+@\S+\.\S+$/.test(email);
    if (!valid || !action) e.preventDefault();
    setError(valid ? "" : "Enter your email address to subscribe.");
    setClosed(valid && !action);
  }

  return (
    <section
      aria-labelledby="newsletter-title"
      className="grid gap-6 border-b border-rule pb-10 md:grid-cols-2 md:items-end md:gap-12 md:pb-12"
    >
      <div>
        <h2
          id="newsletter-title"
          className="font-display text-[40px] leading-[0.95] font-extrabold text-balance uppercase min-[75rem]:text-5xl"
        >
          Subscribe to our emails
        </h2>
        <p className="mt-3 text-base text-muted">Be the first to know about new collections and special offers.</p>
      </div>
      <form action={action} method="post" onSubmit={check} noValidate>
        <Field.Root name="email" invalid={error !== ""}>
          <Field.Label className="font-label text-[15px] font-semibold">Email</Field.Label>
          <div className="mt-2 flex">
            <Field.Control
              type="email"
              required
              autoComplete="email"
              aria-describedby="newsletter-message"
              className="h-[54px] w-full min-w-0 flex-1 border-[1.5px] border-r-0 border-[#77736b] bg-night-2 px-4 text-base text-bone focus:border-bone data-invalid:border-[#e8b4a0]"
            />
            <button
              type="submit"
              className="press h-[54px] shrink-0 border-[1.5px] border-thread bg-thread px-6 text-[15px] font-semibold text-night hover:border-thread-light hover:bg-thread-light md:px-8"
            >
              Subscribe
            </button>
          </div>
        </Field.Root>
        <p id="newsletter-message" role="status" className="font-label text-[15px] font-semibold not-empty:mt-3">
          {error && <span className="text-[#e8b4a0]">{error}</span>}
          {closed && (
            <>
              Email signups open soon. Until then, follow along on{" "}
              <a href={site.instagram} className="underline underline-offset-4">
                Instagram
              </a>
              .
            </>
          )}
        </p>
      </form>
    </section>
  );
}
