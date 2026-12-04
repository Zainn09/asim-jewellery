"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, MoveRight } from "lucide-react";
import type { Campaign } from "@/lib/store-types";
import { useI18n } from "@/lib/i18n/provider";
import { campaignCopy } from "@/lib/i18n/content";

/**
 * Cinematic opening. A still campaign image is the base layer (never blocks
 * the page), with an optional muted loop over it when the brand supplies one.
 * Parallax is a single transform, disabled for reduced motion.
 */
export function Hero({ campaign, videoSrc }: { campaign?: Campaign; videoSrc?: string | null }) {
  const { locale, t } = useI18n();
  const copy = campaignCopy(campaign, locale);
  const [offset, setOffset] = useState(0);
  const [videoReady, setVideoReady] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < window.innerHeight * 1.2) setOffset(y * 0.18);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      ref={ref}
      aria-label="Asim Jewellery Studio campaign"
      className="relative isolate flex min-h-[calc(100svh-var(--header-h,72px)-34px)] items-end overflow-hidden"
      style={{ background: "#0d0c0a" }}
    >
      <div className="absolute inset-0 -z-10 overflow-hidden" style={{ transform: `translate3d(0, ${offset}px, 0)` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/media/hero-atelier-1920.webp"
          alt="A handcrafted silver pendant with a faceted smoky quartz stone resting on warm travertine"
          className="size-full scale-[1.06] object-cover object-center"
          fetchPriority="high"
          width={1920}
          height={1080}
        />
        {videoSrc && (
          <video
            className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 ${videoReady ? "opacity-100" : "opacity-0"}`}
            src={videoSrc}
            poster="/media/hero-atelier-1920.webp"
            autoPlay
            muted
            loop
            playsInline
            preload="none"
            aria-hidden
            onCanPlay={() => setVideoReady(true)}
          />
        )}
      </div>

      {/* scrims: legibility without flattening the photograph */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(105deg, rgba(9,8,7,0.86) 0%, rgba(9,8,7,0.55) 38%, rgba(9,8,7,0.12) 66%, rgba(9,8,7,0.32) 100%)",
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 -z-10 h-1/2"
        style={{ background: "linear-gradient(to top, rgba(9,8,7,0.9), transparent)" }}
      />

      <div className="shell relative w-full pb-14 pt-24 text-[#f5f0e6] sm:pb-20">
        {/*
          No character-count cap here. It was clamping the headline to 19ch on
          mobile, which on a long word broke mid-syllable and on a short one
          left the copy floating in a narrow column. The block now takes the
          shell's full width and the paragraph below sets its own comfortable
          measure.
        */}
        <div className="w-auto max-w-none">
          <p className="eyebrow mb-6 animate-fade text-[#d6b779]" style={{ animationDelay: "120ms" }}>
            {copy.eyebrow ?? (locale === "ar" ? "الاستوديو · مسقط" : "The Studio · Muscat")}
          </p>
          <h1 className="display-hero animate-fade-up" style={{ animationDelay: "200ms" }}>
            {copy.title ?? t("hero.title")}
          </h1>
          <p
            className="mt-6 max-w-[38ch] text-[0.95rem] leading-relaxed text-[#efe8db]/85 animate-fade-up sm:text-[1.02rem]"
            style={{ animationDelay: "320ms" }}
          >
            {copy.copy ?? t("hero.body")}
          </p>

          {/*
            Stacked below the sm breakpoint these links stretch to the full
            column, which on a wide phone made them read as a toolbar rather
            than a pair of calls to action. They keep a full-width tap target
            up to 17rem, then sit side by side at their natural width.
          */}
          <div className="mt-9 flex flex-col gap-3 animate-fade-up sm:flex-row sm:items-center" style={{ animationDelay: "440ms" }}>
            {/*
              The banner's first action points at the collections index and the
              second at the brand story. Both labels are set in a heavier
              weight than the surrounding button text so they read as links
              rather than decoration, and the second one carries a ruling line
              that animates in on hover/focus.
            */}
            <Link
              href={copy.ctaHref ?? "/collections"}
              className="btn btn-ivory group w-full max-w-[17rem] sm:w-auto sm:max-w-none"
            >
              <span className="font-bold">{copy.ctaLabel ?? t("hero.explore")}</span>
              {/*
                shrink-0 stops the flex row compressing the glyph when the
                label is long or translated, and the translate is removed under
                reduced-motion — a slide is exactly what that setting asks us
                not to do.
              */}
              <MoveRight
                className="size-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none rtl:rotate-180"
                strokeWidth={1.6}
                aria-hidden
              />
            </Link>
            <Link
              href="/pages/our-story"
              className="btn group w-full max-w-[17rem] border-[#f5f0e6]/45 text-[#f5f0e6] hover:border-[#d6b779] hover:text-[#d6b779] sm:w-auto sm:max-w-none"
            >
              <span className="relative font-bold">
                {t("hero.story")}
                <span
                  aria-hidden
                  className="absolute -bottom-0.5 start-0 h-px w-full origin-left scale-x-100 bg-current opacity-60 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none"
                />
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* scroll cue */}
      <div className="pointer-events-none absolute bottom-5 right-5 hidden items-center gap-3 text-[#f5f0e6]/60 sm:flex">
        <span className="text-[0.56rem] uppercase tracking-[0.3em]">
          {locale === "ar" ? "مرّر" : "Scroll"}
        </span>
        <span className="relative block h-12 w-px overflow-hidden bg-[#f5f0e6]/20">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[lux-scroll_2.4s_ease-in-out_infinite] bg-[#d6b779]" />
        </span>
      </div>

      {/* editorial still inset — desktop only */}
      <div className="pointer-events-none absolute bottom-0 right-0 hidden w-[26%] max-w-[330px] xl:block">
        <div className="relative m-6 overflow-hidden border" style={{ borderColor: "rgba(245,240,230,0.18)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/hero-model.webp"
            alt="Model wearing a fine silver chain with a teardrop pendant"
            className="aspect-[3/4] w-full object-cover"
            loading="lazy"
            width={820}
            height={1100}
          />
        </div>
      </div>

      <style>{`
        @keyframes lux-scroll {
          0% { transform: translateY(-100%); }
          60%, 100% { transform: translateY(200%); }
        }
      `}</style>
      <a href="#collections-intro" className="sr-only">
        Skip campaign, jump to collections
        <ArrowDown />
      </a>
    </section>
  );
}
