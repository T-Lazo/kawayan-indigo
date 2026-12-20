import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Renders the small Markdown subset the policy files use: `##`/`###` headings, paragraphs,
 * `-` lists, `**bold**` and `[links](url)`. Anything else shows as plain text.
 */
export function Prose({ markdown }: { markdown: string }) {
  const blocks = markdown.trim().split(/\n{2,}/);

  return (
    <div className="max-w-[68ch] text-[17px] leading-relaxed text-[#ddd8c8]">
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (lines.every((l) => l.startsWith("- "))) {
          return (
            <ul key={i} className="mt-4 space-y-2">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-3">
                  <span aria-hidden className="mt-[0.8em] h-px w-3 shrink-0 bg-thread" />
                  <span>{inline(l.slice(2))}</span>
                </li>
              ))}
            </ul>
          );
        }
        if (block.startsWith("### ")) {
          return (
            <h3 key={i} className="mt-8 font-label text-lg font-semibold text-bone">
              {inline(block.slice(4))}
            </h3>
          );
        }
        if (block.startsWith("## ")) {
          return (
            <h2
              key={i}
              className="mt-12 font-display text-3xl leading-none font-extrabold text-bone uppercase first:mt-0 md:text-4xl"
            >
              {inline(block.slice(3))}
            </h2>
          );
        }
        return (
          <p key={i} className="mt-4 first:mt-0">
            {inline(lines.join(" "))}
          </p>
        );
      })}
    </div>
  );
}

const TOKEN = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = m.index;
    if (m[1] !== undefined) {
      out.push(
        <strong key={key} className="font-semibold text-bone">
          {inline(m[1])}
        </strong>,
      );
    } else {
      const [label, href] = [m[2], m[3]];
      const cls = "text-bone underline decoration-rule underline-offset-4 hover:decoration-bone";
      out.push(
        href.startsWith("/") ? (
          <Link key={key} href={href} className={cls}>
            {label}
          </Link>
        ) : (
          <a key={key} href={href} className={cls} {...(href.startsWith("http") && { rel: "noopener" })}>
            {label}
          </a>
        ),
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
