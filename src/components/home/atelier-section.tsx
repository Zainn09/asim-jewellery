"use client";

import Link from "next/link";
import { MoveRight } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { campaignCopy } from "@/lib/i18n/content";
import { Reveal } from "@/components/brand/reveal";
import { AtelierViewer } from "@/components/atelier/atelier-viewer";
import type { Campaign } from "@/lib/store-types";

export function AtelierSection({ campaign }: { campaign?: Campaign }) {
  const { locale, t } = useI18n();
  const copy = campaignCopy(campaign, locale);
  return (
    <section
      id="atelier"
      className="relative overflow-hidden py-20 sm:py-28"
      style={{ background: "var(--bg-deep)" }}
      aria-labelledby="atelier-heading"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 22%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 55%), radial-gradient(circle at 82% 78%, color-mix(in srgb, var(--accent) 14%, transparent), transparent 48%)",
        }}
      />
      <div className="shell relative grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <Reveal>
            <p className="eyebrow mb-4 text-[var(--accent)]">
              {copy.eyebrow ?? (locale === "ar" ? "مشغل المجوهرات" : "The Jewellery Atelier")}
            </p>
            <h2 id="atelier-heading" className="display-xl max-w-[14ch]">{t("section.atelier")}</h2>
          </Reveal>
          <Reveal delay={120} className="mt-6 space-y-4">
            <p className="lede">
              {copy.copy ??
                (locale === "ar"
                  ? "اكتشف الشكل والتشطيب والتفاصيل الدقيقة التي تمنح كل قطعة تميّزها."
                  : "Explore the form, finish and fine details that make every piece distinctive.")}
            </p>
            <ul className="space-y-2.5 text-[0.8rem] text-[var(--ink-soft)]">
              {[
                "Rotate and zoom the ring with a mouse or two fingers",
                "Change the metal finish and the stone",
                "Switch between studio, night and daylight lighting",
              ].map((line) => (
                <li key={line} className="flex gap-3">
                  <span className="mt-2 block h-px w-5 shrink-0 bg-[var(--accent)]" aria-hidden />
                  {line}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={200} className="mt-8">
            <Link href="/pages/craftsmanship" className="btn btn-ghost group">
              How pieces are made
              <MoveRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Reveal>
          <Reveal delay={260}>
            <p className="mt-6 max-w-[42ch] text-[0.66rem] leading-relaxed text-[var(--muted)]">
              This is a demonstration model created to show finish and form. Individual pieces will differ in
              proportion, stone and surface.
            </p>
          </Reveal>
        </div>

        <Reveal delay={120} y={34}>
          <AtelierViewer />
        </Reveal>
      </div>
    </section>
  );
}
