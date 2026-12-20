/** Large uppercase title with a rule underneath, shared by the info pages. */
export function PageHeading({ eyebrow, title, aside }: { eyebrow?: string; title: string; aside?: string }) {
  return (
    <header className="border-b border-rule pb-6">
      {eyebrow && <p className="mb-3 font-label text-[15px] text-muted">{eyebrow}</p>}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h1 className="font-display text-[clamp(3.5rem,14vw,6rem)] leading-[0.88] font-black uppercase">{title}</h1>
        {aside && <p className="font-label text-[15px] text-muted">{aside}</p>}
      </div>
    </header>
  );
}
