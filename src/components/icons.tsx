/** Shopping bag, drawn to match the Radix icon set's stroke and grid. */
export function BagIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path d="M4.5 7h11l-.8 9.5h-9.4z" strokeLinejoin="round" />
      <path d="M7.5 7V5.5a2.5 2.5 0 0 1 5 0V7" />
    </svg>
  );
}

/** Front of a parcel, with the tape drawn as stitching. */
export function ParcelIcon({ width, height, className }: { width: number; height: number; className?: string }) {
  const lid = Math.round(height * 0.24);
  return (
    <svg width={width} height={height} fill="none" stroke="currentColor" strokeWidth={2} aria-hidden className={className}>
      <path d={`M1 ${lid}H${width - 1}`} />
      <rect x={1} y={1} width={width - 2} height={height - 2} rx={1.5} />
      <path d={`M${width / 2} 4.5V${height - 3}`} strokeLinecap="round" strokeDasharray="4 4.5" />
    </svg>
  );
}
