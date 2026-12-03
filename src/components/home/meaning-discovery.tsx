"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import type { HydratedProduct } from "@/lib/db";
import { ProductCard } from "@/components/commerce/product-card";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/brand/reveal";
import { useI18n } from "@/lib/i18n/provider";

/**
 * "The Meaning Behind the Piece" — a rule-based discovery experience.
 * Not AI: each occasion maps to the categories, occasions and materials the
 * catalogue actually contains, and every step is skippable.
 */

const OCCASIONS = [
  { key: "love", label: "Love & Romance", labelAr: "الحب والرومانسية", copy: "For the person, and the moment.", copyAr: "للفرد، وللحظة.", occasions: ["anniversary", "valentines", "engagement"], colours: ["Silver / Ivory", "Rose Gold"] },
  { key: "beginning", label: "A New Beginning", labelAr: "بداية جديدة", copy: "A first piece, or a fresh start.", copyAr: "قطعة أولى، أو بداية مختلفة.", occasions: ["everyday", "birthday"], colours: ["Silver"] },
  { key: "milestone", label: "A Personal Milestone", labelAr: "محطة شخصية", copy: "Something earned and kept.", copyAr: "شيء يُستحق ويُحفظ.", occasions: ["anniversary", "festive"], colours: ["Silver / Black", "Gold / Ivory"] },
  { key: "friendship", label: "Friendship", labelAr: "الصداقة", copy: "Small, shared, worn often.", copyAr: "صغيرة، مشتركة، تُلبس كثيراً.", occasions: ["everyday", "gift"], colours: ["Silver"] },
  { key: "family", label: "Family", labelAr: "العائلة", copy: "Names, initials and heirloom intent.", copyAr: "أسماء وأحرف أولى ونية إرث.", occasions: ["gift", "wedding"], colours: ["Silver / Ivory"] },
  { key: "self", label: "A Gift to Myself", labelAr: "هدية لنفسي", copy: "No occasion required.", copyAr: "لا تحتاج مناسبة.", occasions: ["everyday", "festive"], colours: ["Silver"] },
  { key: "wedding", label: "Wedding & Commitment", labelAr: "الزفاف والالتزام", copy: "For the day that begins everything.", copyAr: "ليوم يبدأ كل شيء.", occasions: ["wedding", "engagement"], colours: ["Silver / Ivory", "Gold / Ivory"] },
  { key: "just", label: "Just Because", labelAr: "دون سبب", copy: "The most honest reason.", copyAr: "أصدق الأسباب.", occasions: ["everyday", "gift"], colours: ["Silver"] },
];

const STYLES = [
  { key: "minimal", label: "Minimal & Timeless", labelAr: "بسيط وخالد", copy: "Fine lines, quiet detail.", copyAr: "خطوط رفيعة، تفصيل هادئ.", collections: ["everyday-elegance", "signature"] },
  { key: "bold", label: "Bold & Artistic", labelAr: "جسور وفني", copy: "Sculptural, irregular, present.", copyAr: "نحتي، غير منتظم، حاضر.", collections: ["limited-edition", "signature"] },
  { key: "classic", label: "Classic & Elegant", copy: "Proportion and restraint.", collections: ["bridal", "signature"] },
  { key: "modern", label: "Modern & Distinctive", copy: "Colour and contrast.", collections: ["gemstone", "personalised"] },
];

type Step = 1 | 2 | 3;

export function MeaningDiscovery({ products }: { products: HydratedProduct[] }) {
  const { locale, t } = useI18n();
  const [step, setStep] = useState<Step>(1);
  const [occasion, setOccasion] = useState<string | null>(null);
  const [style, setStyle] = useState<string | null>(null);

  const chosenOccasion = OCCASIONS.find((item) => item.key === occasion);
  const chosenStyle = STYLES.find((item) => item.key === style);

  const matches = useMemo(() => {
    if (!chosenOccasion) return [];
    const scored = products.map((product) => {
      let score = 0;
      if (chosenOccasion.occasions.includes(product.occasion ?? "")) score += 3;
      if (chosenStyle && product.collection && chosenStyle.collections.includes(product.collection.slug)) score += 3;
      if (chosenOccasion.colours.includes(product.colour ?? "")) score += 1;
      if (product.bestSeller) score += 1;
      return { product, score };
    });
    return scored
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((entry) => entry.product);
  }, [chosenOccasion, chosenStyle, products]);

  const restart = () => {
    setStep(1);
    setOccasion(null);
    setStyle(null);
  };

  return (
    <section
      className="relative overflow-hidden py-20 sm:py-28"
      style={{ background: "linear-gradient(115deg, var(--bg-deep) 0%, var(--bg) 55%, var(--bg-deep) 100%)" }}
      aria-labelledby="meaning-heading"
    >
      <div className="shell">
        <Reveal className="mx-auto mb-12 max-w-[52ch] text-center">
          <p className="eyebrow mb-4 text-[var(--accent)]">
            {locale === "ar" ? "المعنى خلف القطعة" : "The meaning behind the piece"}
          </p>
          <h2 id="meaning-heading" className="display-xl">{t("section.discovery")}</h2>
          <p className="lede mx-auto mt-5 text-center">
            {locale === "ar"
              ? "اعثري على قطعة تقول ما تعجز عنه الكلمات أحياناً. سؤالان، واختيار مدروس — دون أي تسجيل."
              : "Find a piece that says what words sometimes cannot. Two questions, a considered selection — nothing to sign up for."}
          </p>
        </Reveal>

        <div className="mx-auto max-w-[1180px]">
          <div className="mb-8 flex items-center justify-center gap-3" aria-label={`Step ${step} of 3`}>
            {[1, 2, 3].map((value) => (
              <span
                key={value}
                className={cn("h-px transition-all duration-500", value <= step ? "w-16 bg-[var(--accent)]" : "w-8 bg-[var(--line-strong)]")}
              />
            ))}
          </div>

          {step === 1 && (
            <div className="animate-fade-up">
              <h3 className="mb-6 text-center text-[0.7rem] uppercase tracking-[0.24em] text-[var(--muted)]">
                What are you celebrating?
              </h3>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {OCCASIONS.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setOccasion(item.key);
                      setStep(2);
                    }}
                    className={cn(
                      "group relative flex min-h-[116px] flex-col justify-between border p-4 text-left transition-all duration-400",
                      occasion === item.key
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                        : "border-[var(--line)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]",
                    )}
                  >
                    <span className="font-[family-name:var(--font-display)] text-[1.12rem] leading-tight">
                      {locale === "ar" && item.labelAr ? item.labelAr : item.label}
                    </span>
                    <span className="mt-3 text-[0.66rem] leading-relaxed text-[var(--muted)]">
                      {locale === "ar" && item.copyAr ? item.copyAr : item.copy}
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-6 text-center">
                <Link href="/shop" className="link-line text-[var(--muted)] hover:text-[var(--accent)]">
                  Skip — browse everything
                </Link>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-fade-up">
              <h3 className="mb-6 text-center text-[0.7rem] uppercase tracking-[0.24em] text-[var(--muted)]">
                And what style feels right?
              </h3>
              <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
                {STYLES.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setStyle(item.key);
                      setStep(3);
                    }}
                    className="group flex min-h-[116px] flex-col justify-between border p-4 text-left transition-all duration-400 hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
                    style={{ borderColor: "var(--line)" }}
                  >
                    <span className="font-[family-name:var(--font-display)] text-[1.12rem] leading-tight">
                      {locale === "ar" && item.labelAr ? item.labelAr : item.label}
                    </span>
                    <span className="mt-3 text-[0.66rem] leading-relaxed text-[var(--muted)]">
                      {locale === "ar" && item.copyAr ? item.copyAr : item.copy}
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-6">
                <button type="button" onClick={() => setStep(1)} className="link-line text-[var(--muted)] hover:text-[var(--accent)]">
                  <ArrowLeft className="size-3.5" />
                  Back
                </button>
                <button type="button" onClick={() => setStep(3)} className="link-line text-[var(--accent)]">
                  Show me pieces
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-fade-up">
              <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--line)" }}>
                <p className="text-[0.72rem] uppercase tracking-[0.16em] text-[var(--muted)]">
                  {chosenOccasion?.label}
                  {chosenStyle ? ` · ${chosenStyle.label}` : ""}
                  <span className="ml-2 text-[var(--accent)]">
                    {matches.length} {matches.length === 1 ? "piece" : "pieces"}
                  </span>
                </p>
                <div className="flex items-center gap-5">
                  <button type="button" onClick={() => setStep(2)} className="link-line text-[0.62rem] text-[var(--muted)] hover:text-[var(--accent)]">
                    <ArrowLeft className="size-3" />
                    Back
                  </button>
                  <button type="button" onClick={restart} className="link-line text-[0.62rem] text-[var(--muted)] hover:text-[var(--accent)]">
                    <RotateCcw className="size-3" />
                    Restart
                  </button>
                </div>
              </div>

              {matches.length > 0 ? (
                <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
                  {matches.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <p className="font-[family-name:var(--font-display)] text-2xl">Nothing in the studio matches that pairing yet.</p>
                  <p className="mx-auto mt-2 max-w-[40ch] text-sm text-[var(--muted)]">
                    The catalogue is deliberately small. Browse everything, or write to the studio and we will suggest
                    something — or make it.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link href="/shop" className="btn btn-solid btn-sm">Browse all jewellery</Link>
                    <Link href="/contact" className="btn btn-ghost btn-sm">Ask the studio</Link>
                  </div>
                </div>
              )}

              <p className="mt-8 text-center text-[0.66rem] text-[var(--muted)]">
                Suggestions are matched from the live catalogue by occasion and collection — a rule-based guide, not
                machine learning.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
