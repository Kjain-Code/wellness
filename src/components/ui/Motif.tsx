import { useId } from "react";

/**
 * Bagru / block-print inspired motifs, drawn as SVG so they stay crisp
 * and can be tinted with currentColor.
 */

export function Booti({ className = "", size = 40 }: { className?: string; size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} className={className} aria-hidden>
      <g fill="currentColor">
        {Array.from({ length: 8 }).map((_, i) => (
          <ellipse key={i} cx="20" cy="9" rx="3.6" ry="7.4" transform={`rotate(${i * 45} 20 20)`} opacity={i % 2 ? 0.55 : 1} />
        ))}
        <circle cx="20" cy="20" r="3" />
      </g>
    </svg>
  );
}

/** Repeating block-print field. Tile = booti + dabu dots, offset like a hand-stamped run. */
export function MotifField({
  className = "",
  color = "currentColor",
  opacity = 0.12,
  scale = 1,
}: {
  className?: string;
  color?: string;
  opacity?: number;
  scale?: number;
}) {
  const id = useId().replace(/:/g, "");
  const s = 64 * scale;
  return (
    <svg className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden>
      <defs>
        <pattern id={`m${id}`} width={s} height={s} patternUnits="userSpaceOnUse">
          <g fill={color} opacity={opacity} transform={`scale(${scale})`}>
            {Array.from({ length: 6 }).map((_, i) => (
              <ellipse key={i} cx="16" cy="9" rx="2.6" ry="5.4" transform={`rotate(${i * 60} 16 16)`} />
            ))}
            <circle cx="16" cy="16" r="2" />
            {Array.from({ length: 6 }).map((_, i) => (
              <ellipse key={`b${i}`} cx="48" cy="41" rx="2.6" ry="5.4" transform={`rotate(${i * 60 + 30} 48 48)`} />
            ))}
            <circle cx="48" cy="48" r="2" />
            <circle cx="48" cy="16" r="1.4" />
            <circle cx="16" cy="48" r="1.4" />
            <circle cx="32" cy="32" r="1" />
            <circle cx="0" cy="32" r="1" />
            <circle cx="32" cy="0" r="1" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#m${id})`} />
    </svg>
  );
}

/** Thin stamped border, like the edge of a printed dupatta. */
export function MotifBorder({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={`h-4 w-full ${className}`} aria-hidden>
      <defs>
        <pattern id={`b${id}`} width="28" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 8 L7 2 L14 8 L7 14 Z" fill="currentColor" opacity="0.85" />
          <circle cx="21" cy="8" r="2" fill="currentColor" opacity="0.6" />
        </pattern>
      </defs>
      <rect width="100%" height="16" fill={`url(#b${id})`} />
    </svg>
  );
}

/** Stylised turtle mark — the brand's guide. */
export function TurtleMark({ className = "", size = 40 }: { className?: string; size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden>
      <g fill="currentColor">
        <ellipse cx="32" cy="10" rx="5" ry="6" />
        <path d="M18 18 Q8 14 6 22 Q12 24 20 24 Z" />
        <path d="M46 18 Q56 14 58 22 Q52 24 44 24 Z" />
        <path d="M20 44 Q12 50 14 56 Q20 52 24 46 Z" />
        <path d="M44 44 Q52 50 50 56 Q44 52 40 46 Z" />
        <path d="M32 55 L29 61 L35 61 Z" />
        <ellipse cx="32" cy="34" rx="15" ry="19" />
      </g>
      <g fill="none" stroke="var(--color-sand, #fbf6ef)" strokeWidth="1.6" opacity="0.9">
        <path d="M32 21 L38 27 L38 36 L32 42 L26 36 L26 27 Z" />
        <path d="M26 27 L19 25 M38 27 L45 25 M26 36 L19 40 M38 36 L45 40 M32 42 L32 52 M32 21 L32 16" />
      </g>
    </svg>
  );
}

/**
 * Large decorative Devanagari watermark drawn as SVG text: scales with its
 * width, is hidden from assistive tech and search snippets, and is never
 * picked as the page's Largest Contentful Paint element.
 * The font-size is 30% of the SVG's width.
 */
export function Watermark({ text, className = "", align = "end" }: { text: string; className?: string; align?: "end" | "middle" }) {
  return (
    <svg aria-hidden focusable="false" viewBox="0 0 1000 320" className={`pointer-events-none select-none overflow-visible ${className}`}>
      <text x={align === "end" ? 1000 : 500} y="250" textAnchor={align} fontSize="300" fill="currentColor" style={{ fontFamily: "var(--font-gotu), 'Noto Sans Devanagari', sans-serif" }}>
        {text}
      </text>
    </svg>
  );
}
