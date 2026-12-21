import type { SVGProps } from "react";

export interface ByteSerixMarkProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

/**
 * Geometric interlocking byte-matrix monogram for ByteSerix.
 * Uses currentColor for structural cells and var(--accent) for the active bit.
 */
export function ByteSerixMark({
  size = 24,
  className,
  ...props
}: ByteSerixMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Top stepped row */}
      <rect x="2" y="2" width="5.5" height="5.5" rx="0.75" fill="currentColor" />
      <rect x="9.25" y="2" width="5.5" height="5.5" rx="0.75" fill="currentColor" />
      {/* Active accent bit (MSB marker) */}
      <rect x="16.5" y="2" width="5.5" height="5.5" rx="0.75" fill="var(--accent)" />

      {/* Interlocking center bridge */}
      <rect x="2" y="9.25" width="5.5" height="5.5" rx="0.75" fill="currentColor" />
      <rect x="9.25" y="9.25" width="5.5" height="5.5" rx="0.75" fill="var(--accent)" opacity="0.35" />
      <rect x="16.5" y="9.25" width="5.5" height="5.5" rx="0.75" fill="currentColor" />

      {/* Bottom stepped row */}
      <rect x="2" y="16.5" width="5.5" height="5.5" rx="0.75" fill="currentColor" />
      <rect x="9.25" y="16.5" width="5.5" height="5.5" rx="0.75" fill="currentColor" />
      <rect
        x="17.25"
        y="17.25"
        width="4"
        height="4"
        rx="0.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}
