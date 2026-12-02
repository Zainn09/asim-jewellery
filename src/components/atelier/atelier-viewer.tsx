"use client";

import { Suspense, lazy, useState } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

const Scene = lazy(() => import("./atelier-scene"));

export function AtelierViewer() {
  const [mounted, setMounted] = useState(false);

  if (!mounted) {
    return (
      <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden" style={{ background: "var(--surface)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/media/product-ring.jpg"
          alt="A handcrafted silver ring with a pearl — a photographic reference for the 3D demonstration"
          className="size-full object-cover opacity-45"
          loading="lazy"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <p className="eyebrow text-[var(--accent)]">Interactive atelier</p>
          <p className="max-w-[30ch] font-[family-name:var(--font-display)] text-[1.4rem] leading-tight sm:text-[1.7rem]">
            Load the 3D demonstration ring and explore finishes and stones.
          </p>
          <button type="button" onClick={() => setMounted(true)} className="btn btn-solid btn-sm mt-1">
            Open the atelier
          </button>
          <p className="text-[0.62rem] leading-relaxed text-[var(--muted)]">
            Loads a small 3D scene on demand — nothing loads until you ask.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3" style={{ background: "var(--surface)" }}>
          <Loader2 className="size-5 animate-spin text-[var(--accent)]" />
          <p className="text-[0.68rem] uppercase tracking-[0.18em] text-[var(--muted)]">Preparing the bench</p>
        </div>
      }
    >
      <div className="relative">
        <Scene />
        <button
          type="button"
          onClick={() => setMounted(false)}
          className="absolute right-3 top-3 z-10 grid size-9 place-items-center border text-[var(--ink)]"
          style={{ background: "color-mix(in srgb, var(--card) 85%, transparent)", borderColor: "var(--line)" }}
          aria-label="Close the 3D atelier"
        >
          <RotateCcw className="size-3.5" strokeWidth={1.4} />
        </button>
      </div>
    </Suspense>
  );
}

export { cn };
