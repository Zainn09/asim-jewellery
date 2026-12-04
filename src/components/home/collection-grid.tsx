"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Collection } from "@/lib/store-types";
import { useI18n } from "@/lib/i18n/provider";
import { collectionText } from "@/lib/i18n/content";
import { Reveal } from "@/components/brand/reveal";

const SPAN = [
  "lg:col-span-7 lg:row-span-2 aspect-[4/5] lg:aspect-auto lg:min-h-[620px]",
  "lg:col-span-5 aspect-[4/3] lg:aspect-[5/4]",
  "lg:col-span-5 aspect-[4/3] lg:aspect-[5/4]",
  "lg:col-span-5 aspect-[4/3]",
  "lg:col-span-7 aspect-[4/5] lg:aspect-[16/11]",
];

export function CollectionGrid({
  collections,
  counts,
}: {
  collections: Collection[];
  counts: Record<string, number>;
}) {
  const { locale, t } = useI18n();
  return (
    <section id="collections-intro" className="shell py-20 sm:py-28">
      <Reveal className="mb-12 flex flex-col gap-6 sm:mb-16 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow mb-4 text-[var(--accent)]">
            {locale === "ar" ? "تسوّق المجموعات" : "Shop the collections"}
          </p>
          <h2 className="display-xl max-w-[16ch]">{t("section.curated")}</h2>
        </div>
        <p className="lede lg:max-w-[36ch] lg:text-end">
          {locale === "ar"
            ? "مجموعات تحتفي بالحرفية والتميّز والتصميم الخالد — كل واحدة مبنية حول طريقة مختلفة لتنسيق الفضة."
            : "Explore collections that celebrate craftsmanship, individuality and timeless design — each one built around a different way of wearing silver."}
        </p>
      </Reveal>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:gap-4">
        {collections.slice(0, 5).map((collection, index) => (
          <Reveal
            key={collection.id}
            delay={index * 70}
            className={`group relative overflow-hidden ${SPAN[index] ?? SPAN[1]}`}
          >
            <Link href={`/collections/${collection.slug}`} className="block size-full">
              <div className="relative size-full min-h-[240px] overflow-hidden" style={{ background: "var(--surface)" }}>
                {collection.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={collection.image}
                    alt=""
                    className="absolute inset-0 size-full object-cover transition-transform duration-[1400ms] group-hover:scale-[1.045]"
                    loading="lazy"
                    width={820}
                    height={1100}
                  />
                ) : (
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "radial-gradient(120% 90% at 30% 15%, var(--surface) 0%, var(--bg-deep) 55%, var(--bg) 100%)",
                    }}
                  >
                    <div
                      className="absolute inset-0 opacity-[0.5]"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(135deg, transparent 0 22px, color-mix(in srgb, var(--line) 60%, transparent) 22px 23px)",
                      }}
                    />
                  </div>
                )}
                <div
                  className="absolute inset-0 transition-opacity duration-700"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(12,11,9,0.82) 0%, rgba(12,11,9,0.24) 46%, rgba(12,11,9,0.04) 100%)",
                  }}
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-[#f5f0e6] sm:p-6">
                  <div>
                    <p className="mb-1.5 text-[0.58rem] uppercase tracking-[0.24em] text-[#d6b779]">
                      {counts[collection.id] ?? 0} {(counts[collection.id] ?? 0) === 1 ? "piece" : "pieces"}
                    </p>
                    <h3 className="font-[family-name:var(--font-display)] text-[1.6rem] leading-tight sm:text-[1.9rem]">
                      {collectionText(collection, locale).name}
                    </h3>
                    {collectionText(collection, locale).tagline && (
                      <p className="mt-1 max-w-[30ch] text-[0.78rem] leading-relaxed text-[#f5f0e6]/70">
                        {collectionText(collection, locale).tagline}
                      </p>
                    )}
                  </div>
                  <span
                    className="grid size-10 shrink-0 place-items-center rounded-full border border-[#f5f0e6]/35 transition-all duration-500 group-hover:border-[#d6b779] group-hover:bg-[#d6b779] group-hover:text-[#14110b]"
                    aria-hidden
                  >
                    <ArrowUpRight className="size-4" strokeWidth={1.4} />
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>
        ))}

        {/*
          Category quick links.

          The five collection tiles tile the 12-column grid exactly
          (7+5 / 7+5 / 5+7), so this panel used to sit alone on a fourth row
          at 5 columns wide and leave seven columns of dead space beside it.
          It now takes the full width and runs horizontally from lg up, which
          closes the grid flush and reads as a deliberate footer band for the
          section rather than a stray tile.
        */}
        <Reveal
          delay={350}
          className="group relative overflow-hidden sm:col-span-2 lg:col-span-12"
        >
          <div
            style={{ background: "var(--surface)", border: "1px solid var(--line)" }}
            className="flex size-full flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12"
          >
            <div className="lg:max-w-[26rem]">
              <p className="eyebrow mb-3 text-[var(--accent)]">
                {locale === "ar" ? "أو ابدأ بالشكل" : "Or begin with a form"}
              </p>
              <p className="font-[family-name:var(--font-display)] text-[1.6rem] leading-tight">
                {locale === "ar"
                  ? "خواتم وعقود وأقراط وما بينها."
                  : "Rings, necklaces, earrings and the objects in between."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 lg:justify-end">
              {[
                ["Rings", "rings", "خواتم"],
                ["Necklaces", "necklaces", "عقود"],
                ["Earrings", "earrings", "أقراط"],
                ["Bracelets", "bracelets", "أساور"],
                ["Bangles", "bangles", "أسورة صلبة"],
                ["Pendants", "pendants", "دلايات"],
              ].map(([label, slug, labelAr]) => (
                <Link
                  key={slug}
                  href={`/shop?category=${slug}`}
                  className="link-line text-[0.66rem] text-[var(--ink-soft)] hover:text-[var(--accent)]"
                >
                  {locale === "ar" ? labelAr : label}
                </Link>
              ))}
              <Link
                href="/collections"
                className="link-line text-[0.66rem] text-[var(--accent)] lg:ms-4"
              >
                {locale === "ar" ? "كل المجموعات" : "All collections"}
                <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
