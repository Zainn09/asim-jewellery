"use client";

import { Suspense, lazy, useEffect, useState } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";

const Scene = lazy(() => import("./atelier-scene"));

export function AtelierViewer() {
  const { locale } = useI18n();
  const [mounted, setMounted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  if (!mounted) {
    return (
      <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden" style={{ background: "var(--surface)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/media/product-ring-840.webp"
          alt="A handcrafted silver ring with a pearl — a photographic reference for the 3D demonstration"
          className="size-full object-cover opacity-45"
          width={840}
          height={840}
          loading="lazy"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <p className="eyebrow text-[var(--accent)]">
            {locale === "ar" ? "المشغل التفاعلي" : "Interactive atelier"}
          </p>
          <p className="max-w-[30ch] font-[family-name:var(--font-display)] text-[1.4rem] leading-tight sm:text-[1.7rem]">
            {locale === "ar"
              ? "حمّلي خاتم العرض ثلاثي الأبعاد واستكشفي التشطيبات والأحجار."
              : "Load the 3D demonstration ring and explore finishes and stones."}
          </p>
          <button type="button" onClick={() => setMounted(true)} className="btn btn-solid btn-sm mt-1">
            {reducedMotion
              ? locale === "ar" ? "افتحي المشغل الثابت" : "Open the still atelier"
              : locale === "ar" ? "افتحي المشغل" : "Open the atelier"}
          </button>
          <p className="text-[0.62rem] leading-relaxed text-[var(--muted)]">
            {locale === "ar"
              ? reducedMotion
                ? "جهازك يطلب تقليل الحركة — يُفتح المشهد دون دوران."
                : "يحمّل مشهداً ثلاثي الأبعاد صغيراً عند الطلب — لا شيء يُحمَّل قبل ذلك."
              : reducedMotion
                ? "Your device asks for reduced motion — the scene opens without orbit animation."
                : "Loads a small 3D scene on demand — nothing loads until you ask."}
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
        <Scene reducedMotion={reducedMotion} />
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

