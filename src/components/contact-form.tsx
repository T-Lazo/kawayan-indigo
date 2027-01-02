"use client";

import { Field } from "@base-ui/react/field";
import { useState } from "react";

const inputClass =
  "mt-2 w-full border-[1.5px] border-[#77736b] bg-night-2 px-4 text-base text-bone placeholder:text-[#8f8a80] focus:border-bone data-invalid:border-[#e8b4a0]";

/**
 * The same fields as the current store's contact form. Until a mail service is connected, sending
 * opens the visitor's email app with the message filled in, addressed to the store.
 */
export function ContactForm({ to }: { to: string }) {
  const [error, setError] = useState("");

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const [name, email, phone, comment] = ["name", "email", "phone", "comment"].map(get);

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter your email address so we can reply.");
      return;
    }
    if (!comment) {
      setError("Write a message before sending.");
      return;
    }
    setError("");

    const body = [comment, "", `Name: ${name || "-"}`, `Email: ${email}`, phone && `Phone: ${phone}`]
      .filter((l) => l !== "")
      .join("\n");
    const subject = name ? `Message from ${name}` : "Message from the website";
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 sm:grid-cols-2">
      <Field.Root name="name">
        <Field.Label className="font-label text-[15px] font-semibold">Name</Field.Label>
        <Field.Control autoComplete="name" className={`${inputClass} h-[54px]`} />
      </Field.Root>
      <Field.Root name="email">
        <Field.Label className="font-label text-[15px] font-semibold">
          Email <span className="text-muted">(required)</span>
        </Field.Label>
        <Field.Control type="email" required autoComplete="email" className={`${inputClass} h-[54px]`} />
      </Field.Root>
      <Field.Root name="phone" className="sm:col-span-2">
        <Field.Label className="font-label text-[15px] font-semibold">Phone</Field.Label>
        <Field.Control type="tel" autoComplete="tel" className={`${inputClass} h-[54px]`} />
      </Field.Root>
      <Field.Root name="comment" className="sm:col-span-2">
        <Field.Label className="font-label text-[15px] font-semibold">Message</Field.Label>
        <Field.Control
          render={<textarea rows={6} />}
          placeholder="Sizing questions, custom requests, or anything else"
          className={`${inputClass} py-3 leading-relaxed`}
        />
      </Field.Root>

      <div className="sm:col-span-2">
        <p role="alert" className="min-h-6 font-label text-[15px] font-semibold text-[#e8b4a0]">
          {error}
        </p>
        <button
          type="submit"
          className="press mt-1 h-[58px] w-full border-[1.5px] border-thread bg-thread px-8 text-base font-semibold text-night hover:border-thread-light hover:bg-thread-light sm:w-auto"
        >
          Send us a note
        </button>
        <p className="mt-3 font-label text-sm text-muted">This opens your email app with your message ready to send.</p>
      </div>
    </form>
  );
}
