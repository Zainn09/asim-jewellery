"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { NavPreview } from "@/data/navigation";

/**
 * The photograph pane beside "Shop by Category".
 *
 * Two behaviours, both driven by which link the pointer is over:
 *
 *   - the pane cross-fades from the category it was showing to the new one,
 *     rather than snapping, so scanning down the list reads as one motion
 *   - inside a category, the second frame replaces the first on hover —
 *     the same alternate-shot idea as the product cards
 *
 * Both frames are real catalogue photographs passed in from the navigation
 * data; nothing here is a placeholder, and every image carries its alt text
 * because this is content, not decoration.
 *
 * On a touch device there is no hover, so the pane shows the first category
 * and the swap simply never fires — the links themselves are unaffected.
 */
export function CategoryPreview({
  preview,
  labels,
}: {
  preview?: NavPreview;
  /** Accessible caption words: "Browse", "in the studio". */
  labels: { browse: string; count?: string };
}) {
  const [shown, setShown] = useState<NavPreview | undefined>(preview);
  const [previous, setPrevious] = useState<NavPreview | undefined>(undefined);
  const [hovering, setHovering] = useState(false);

  // Keep the outgoing frame mounted until the new one has faded in over it.
  useEffect(() => {
    if (!preview || preview.primary === shown?.primary) return;
    setPrevious(shown);
    setShown(preview);
    const timer = window.setTimeout(() => setPrevious(undefined), 520);
    return () => window.clearTimeout(timer);
  }, [preview, shown]);

  if (!shown) return null;

  const frames = [
    { ...shown, active: true },
    ...(previous ? [{ ...previous, active: false }] : []),
  ];

  return (
    <div
      className="relative aspect-[4/5] w-full overflow-hidden"
      style={{ background: "var(--surface)" }}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      {frames.map((frame) => (
        <div
          key={`${frame.primary}-${frame.active ? "in" : "out"}`}
          className={cn(
            "absolute inset-0 transition-opacity duration-500",
            frame.active ? "opacity-100" : "opacity-0",
          )}
          style={{ transitionTimingFunction: "cubic-bezier(0.22,1,0.36,1)" }}
        >
          {/* Primary frame — always present so there is never a blank box. */}
          <Image
            src={frame.primary}
            alt={frame.alt}
            fill
            sizes="(min-width: 1024px) 340px, 100vw"
            className={cn(
              "object-cover transition-[opacity,transform] duration-700",
              "group-hover/preview:scale-[1.03]",
              frame.secondary && hovering ? "opacity-0" : "opacity-100",
            )}
          />
          {/* Alternate shot, only rendered when the catalogue actually has one. */}
          {frame.secondary && (
            <Image
              src={frame.secondary}
              alt=""
              aria-hidden
              fill
              sizes="(min-width: 1024px) 340px, 100vw"
              className={cn(
                "object-cover transition-[opacity,transform] duration-700",
                "group-hover/preview:scale-[1.03]",
                hovering ? "opacity-100" : "opacity-0",
              )}
            />
          )}
        </div>
      ))}

      {/* Legibility scrim and caption. */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5"
        style={{ background: "linear-gradient(to top, rgba(12,10,8,0.78), transparent)" }}
      />
      <div className="pointer-events-none absolute inset-x-4 bottom-4 text-[#f5f0e6]">
        <p className="text-[0.58rem] uppercase tracking-[0.22em] text-[#d6b779]">
          {labels.browse}
        </p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-[1.05rem] leading-tight">
          {shown.productName}
        </p>
      </div>
    </div>
  );
}
