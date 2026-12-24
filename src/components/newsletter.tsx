"use client";

import { Field } from "@base-ui/react/field";
import { useState } from "react";

const action = process.env.NEXT_PUBLIC_NEWSLETTER_URL;

/** Email signup, posted straight to the mailing list service. Shows nothing until its address is set. */
export function Newsletter() {
  const [error, setError] = useState("");
  if (!action) return null;

  function check(e: React.FormEvent<HTMLFormElement>) {
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    const valid = /^\S+@\S+\.\S+$/.test(email);
    if (!valid) e.preventDefault();
    setError(valid ? "" : "Enter your email address to subscribe.");
  }

  return (
    <section aria-labelledby="newsletter-title" className="py-16 md:py-24">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-5 md:grid-cols-2 md:gap-12 md:px-12">
        <div>
          <h2
            id="newsletter-title"
            className="font-display text-[clamp(60px,8vw,88px)] leading-[0.9] font-black text-balance uppercase"
          >
            Subscribe to our emails
          </h2>
          <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-[#ddd8c8]">
            Be the first to know about new collections and special offers.
          </p>
        </div>
        <form action={action} method="post" onSubmit={check} noValidate className="self-end">
          <Field.Root name="email" invalid={error !== ""}>
            <Field.Label className="font-label text-[15px] font-semibold">Email</Field.Label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <Field.Control
                type="email"
                required
                autoComplete="email"
                aria-describedby="newsletter-error"
                className="h-[54px] w-full min-w-0 border-[1.5px] border-[#77736b] bg-night-2 px-4 text-base text-bone focus:border-bone data-invalid:border-[#e8b4a0] sm:flex-1"
              />
              <button
                type="submit"
                className="h-[54px] border-[1.5px] border-bone bg-bone px-8 text-[15px] font-semibold text-night hover:bg-white"
              >
                Subscribe
              </button>
            </div>
          </Field.Root>
          <p
            id="newsletter-error"
            role="alert"
            className="mt-3 min-h-6 font-label text-[15px] font-semibold text-[#e8b4a0]"
          >
            {error}
          </p>
        </form>
      </div>
    </section>
  );
}
