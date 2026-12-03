"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, X, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";

interface GalleryImage {
  url: string;
  alt: string;
}

/**
 * Product gallery: thumbnails, keyboard navigation, swipe on touch and a
 * full-screen viewer with pointer-tracking zoom.
 */
export function ProductGallery({ images, name }: { images: GalleryImage[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const touchStart = useRef<number | null>(null);

  const safeImages = images.length > 0 ? images : [{ url: "/media/product-ring.jpg", alt: name }];

  const next = useCallback(() => setIndex((current) => (current + 1) % safeImages.length), [safeImages.length]);
  const prev = useCallback(() => setIndex((current) => (current - 1 + safeImages.length) % safeImages.length), [safeImages.length]);

  useEffect(() => {
    if (!viewerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setViewerOpen(false);
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") prev();
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [viewerOpen, next, prev]);

  return (
    <div className="lg:sticky lg:top-24">
      <div
        className="relative overflow-hidden"
        style={{ background: "var(--surface)" }}
        onTouchStart={(event) => {
          touchStart.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          if (touchStart.current == null) return;
          const delta = event.changedTouches[0].clientX - touchStart.current;
          if (Math.abs(delta) > 48) (delta < 0 ? next : prev)();
          touchStart.current = null;
        }}
      >
        <div className="relative aspect-[4/5]">
          {safeImages.map((image, imageIndex) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={`${image.url}-${imageIndex}`}
              src={image.url}
              alt={image.alt || `${name} — view ${imageIndex + 1}`}
              className={cn(
                "absolute inset-0 size-full object-cover transition-opacity duration-500",
                imageIndex === index ? "opacity-100" : "pointer-events-none opacity-0",
              )}
              width={1120}
              height={1400}
              fetchPriority={imageIndex === 0 ? "high" : "auto"}
              loading={imageIndex === 0 ? "eager" : "lazy"}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setViewerOpen(true);
            setZoom(false);
          }}
          className="absolute right-3 top-3 grid size-9 place-items-center border"
          style={{ background: "color-mix(in srgb, var(--card) 82%, transparent)", borderColor: "var(--line)" }}
          aria-label={`Open ${name} full screen`}
        >
          <Maximize2 className="size-3.5" strokeWidth={1.5} />
        </button>

        <span
          className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2 py-1 text-[0.58rem] uppercase tracking-[0.14em]"
          style={{ background: "color-mix(in srgb, var(--card) 80%, transparent)", color: "var(--muted)" }}
        >
          <ZoomIn className="size-3" strokeWidth={1.5} />
          Hover to zoom
        </span>

        {safeImages.length > 1 && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5" aria-hidden>
            {safeImages.map((_, imageIndex) => (
              <span
                key={imageIndex}
                className={cn("h-1 rounded-full transition-all", imageIndex === index ? "w-5 bg-[var(--accent)]" : "w-1.5 bg-[var(--line-strong)]")}
              />
            ))}
          </div>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2" role="tablist" aria-label={`${name} images`}>
          {safeImages.map((image, imageIndex) => (
            <button
              key={`${image.url}-thumb-${imageIndex}`}
              type="button"
              role="tab"
              aria-selected={imageIndex === index}
              onClick={() => setIndex(imageIndex)}
              className={cn("relative aspect-square overflow-hidden border transition-colors", imageIndex === index ? "border-[var(--accent)]" : "border-transparent hover:border-[var(--line-strong)]")}
              style={{ background: "var(--surface)" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt="" className="size-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {viewerOpen && (
        <div className="fixed inset-0 z-[110] bg-black/92 animate-fade" role="dialog" aria-modal="true" aria-label={`${name} full screen viewer`}>
          <button
            type="button"
            onClick={() => setViewerOpen(false)}
            className="absolute right-4 top-4 z-10 grid size-11 place-items-center text-white/80 hover:text-white"
            aria-label="Close viewer"
          >
            <X className="size-6" strokeWidth={1.3} />
          </button>
          <div
            className="flex size-full items-center justify-center p-4 sm:p-10"
            onClick={() => setZoom((value) => !value)}
            onMouseMove={(event) => {
              const bounds = event.currentTarget.getBoundingClientRect();
              setOrigin({
                x: ((event.clientX - bounds.left) / bounds.width) * 100,
                y: ((event.clientY - bounds.top) / bounds.height) * 100,
              });
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={safeImages[index].url}
              alt={safeImages[index].alt}
              className={cn("max-h-full max-w-full object-contain transition-transform duration-300", zoom ? "scale-[1.7] cursor-zoom-out" : "cursor-zoom-in")}
              style={{ transformOrigin: `${origin.x}% ${origin.y}%` }}
            />
          </div>
          {safeImages.length > 1 && (
            <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-2">
              <button type="button" onClick={prev} className="border border-white/30 px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.14em] text-white/80">
                Prev
              </button>
              <span className="text-[0.62rem] text-white/60">
                {index + 1} / {safeImages.length}
              </span>
              <button type="button" onClick={next} className="border border-white/30 px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.14em] text-white/80">
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
