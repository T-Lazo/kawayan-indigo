"use client";

import { Field } from "@base-ui/react/field";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import Link from "next/link";
import { useId, useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import { SizeGuide } from "@/components/product/size-guide";
import { formatPrice, type Product } from "@/lib/products";

/**
 * Made-to-order options, placed after the name and price. A sold-out product shows the same
 * options disabled so the sizing is still visible.
 */
export function BuyBox({ product, terms }: { product: Product; terms: string[] }) {
  const { options, available } = product;
  const { add } = useCart();
  const [waist, setWaist] = useState<number | null>(null);
  // Single-choice options start selected, but nothing looks chosen on a sold-out product.
  const [inseam, setInseam] = useState<number | null>(
    available && options.inseam.length === 1 ? options.inseam[0] : null,
  );
  const [fit, setFit] = useState<string | null>(available ? (options.fit[0] ?? null) : null);
  const [tag, setTag] = useState("");
  const [tried, setTried] = useState(false);

  const cleanTag = tag.trim().toUpperCase();
  const missing = [!waist && "a waist size", !inseam && "an inseam", options.fit.length > 0 && !fit && "a fit", options.tagMaxLength && !cleanTag && "the name for your tag"].filter(
    Boolean,
  );
  // Only nag after a submit attempt, then update live as each choice is made.
  const error = tried && missing.length ? `Choose ${missing.join(", ").replace(/, ([^,]*)$/, " and $1")}.` : "";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!available) return;
    if (missing.length) {
      setTried(true);
      return;
    }
    setTried(false);
    add(
      { handle: product.handle, name: product.name, price: product.price, waist: waist!, inseam: inseam!, fit: fit ?? "", photo: product.card, ...(options.tagMaxLength && { tag: cleanTag }) },
      e.currentTarget.querySelector("[type=submit]")!.getBoundingClientRect(),
    );
  }

  return (
    <form onSubmit={submit} noValidate className="mt-2">
      <OptionGroup
        label="Waist"
        unit="inches"
        values={options.waist}
        value={waist}
        onChange={setWaist}
        disabled={!available}
        help={<SizeGuide product={product} />}
      />
      <OptionGroup
        label="Inseam"
        unit="inches"
        values={options.inseam}
        value={inseam}
        onChange={setInseam}
        disabled={!available}
      />
      {options.fit.length > 0 && (
        <OptionGroup label="Fit" values={options.fit} value={fit} onChange={setFit} disabled={!available} />
      )}

      {!!options.tagMaxLength && (
        <Field.Root disabled={!available} className="mt-7">
          <Field.Label className="font-label text-[15px] font-semibold">Name for your leather tag</Field.Label>
          <div className="mt-2.5 flex gap-3">
            <Field.Control
              value={tag}
              onChange={(e) => setTag(e.target.value.replace(/[^\p{L}\p{N} ]/gu, ""))}
              maxLength={options.tagMaxLength}
              autoComplete="off"
              placeholder="Your name or initials"
              className="h-[54px] min-w-0 flex-1 border-[1.5px] border-[#77736b] bg-night-2 px-4 font-label text-lg tracking-wide text-bone uppercase placeholder:text-[#8f8a80] placeholder:normal-case focus:border-bone data-disabled:cursor-not-allowed data-disabled:border-[#2e2c2b] data-disabled:text-[#77736b]"
            />
            <div
              aria-hidden
              className={`grid h-[54px] w-[104px] shrink-0 ${available ? "" : "opacity-35 grayscale"} place-items-center overflow-hidden rounded-[3px] border border-[#6b3d24] bg-[linear-gradient(135deg,#9a5c3a,#7c4529)] px-2 font-display text-xl font-extrabold tracking-[0.08em] whitespace-nowrap text-bone shadow-[inset_0_0_0_3px_rgb(0_0_0/.12)]`}
            >
              <span className="truncate">{cleanTag || "KI"}</span>
            </div>
          </div>
          <Field.Description className="mt-2 font-label text-sm text-muted">
            Up to {options.tagMaxLength} letters or numbers, stamped into the leather tag.
          </Field.Description>
        </Field.Root>
      )}

      <p role="alert" className="mt-4 min-h-6 font-label text-[15px] font-semibold text-[#e8b4a0]">
        {error}
      </p>

      {available ? (
        <>
          <button
            type="submit"
            className="press mt-1 h-[58px] w-full border-[1.5px] border-thread bg-thread text-base font-semibold text-night hover:border-thread-light hover:bg-thread-light"
          >
            Add to bag · {formatPrice(product.price)}
          </button>
          <OrderTerms terms={terms} />
        </>
      ) : (
        <>
          <button
            type="button"
            disabled
            className="mt-1 h-[58px] w-full cursor-not-allowed border-[1.5px] border-[#4a4744] text-base font-semibold text-[#8f8a80]"
          >
            Sold out
          </button>
          <p className="mt-3 font-label text-[15px] text-muted">
            Follow{" "}
            <a href="https://www.instagram.com/kawayan.indigo/" className="text-bone underline underline-offset-4">
              @kawayan.indigo
            </a>{" "}
            for updates.
          </p>
        </>
      )}
    </form>
  );
}

/** What to know before ordering. The first line stands out up to its first comma. */
function OrderTerms({ terms: [making, ...others] }: { terms: string[] }) {
  const [lead, ...rest] = making.split(",");
  return (
    <ul className="mt-5 space-y-1.5 font-label text-[17px] leading-snug text-bone">
      <li>
        <span className="font-semibold">{lead}</span>
        {rest.length > 0 && `,${rest.join(",")}`}
      </li>
      {others.map((line, i) => (
        <li key={i}>
          {line}
          {i === others.length - 1 && (
            <>
              {" "}
              <Link
                href="/policies/refund-policy"
                className="whitespace-nowrap text-bone underline decoration-rule underline-offset-4 hover:decoration-bone"
              >
                Refund policy
              </Link>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

function OptionGroup<T extends string | number>({
  label,
  unit,
  values,
  value,
  onChange,
  disabled,
  help,
}: {
  label: string;
  unit?: string;
  values: T[];
  value: T | null;
  onChange: (value: T) => void;
  disabled: boolean;
  /** Sits beside the label. */
  help?: React.ReactNode;
}) {
  const id = useId();
  return (
    <div className="mt-6">
      <div className="flex items-baseline justify-between gap-4 font-label text-[15px]">
        <span className="flex items-baseline gap-4">
          <span id={id} className="font-semibold">
            {label}
          </span>
          {help}
        </span>
        {unit && <span className="text-muted">{unit}</span>}
      </div>
      <RadioGroup
        aria-labelledby={id}
        value={value}
        onValueChange={(v) => onChange(v as T)}
        disabled={disabled}
        className="mt-2.5 flex flex-wrap gap-2"
      >
        {values.map((v) => (
          <Radio.Root
            key={v}
            value={v}
            className="press inline-flex h-11 min-w-12 cursor-pointer [--press:0.94] items-center justify-center border-[1.5px] border-[#77736b] px-3.5 font-label text-base font-semibold select-none hover:border-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bone data-checked:border-bone data-checked:bg-bone data-checked:text-night data-disabled:cursor-not-allowed data-disabled:border-[#2e2c2b] data-disabled:text-[#77736b] data-disabled:hover:border-[#2e2c2b]"
          >
            {v}
          </Radio.Root>
        ))}
      </RadioGroup>
    </div>
  );
}
