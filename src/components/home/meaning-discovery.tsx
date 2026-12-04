"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Wand2 } from "lucide-react";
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
  { key: "classic", label: "Classic & Elegant", labelAr: "كلاسيكي وأنيق", copy: "Proportion and restraint.", copyAr: "تناسب واعتدال.", collections: ["bridal", "signature"] },
  { key: "modern", label: "Modern & Distinctive", labelAr: "عصري ومميّز", copy: "Colour and contrast.", copyAr: "لون وتباين.", collections: ["gemstone", "personalised"] },
];

type Step = 1 | 2 | 3;

export function MeaningDiscovery({ products }: { products: HydratedProduct[] }) {
  const { locale, t } = useI18n();
  const [step, setStep] = useState<Step>(1);
  const [occasion, setOccasion] = useState<string | null>(null);
  const [style, setStyle] = useState<string | null>(null);

  /** Compact bilingual helper — this section is prose-heavy. */
  const L = (en: string, ar: string) => (locale === "ar" ? ar : en);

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

  const steps: { id: Step; label: string }[] = [
    { id: 1, label: L("The moment", "المناسبة") },
    { id: 2, label: L("The style", "الأسلوب") },
    { id: 3, label: L("Your selection", "اختيارك") },
  ];

  return (
    <section
      className="relative overflow-hidden py-20 sm:py-28"
      style={{ background: "linear-gradient(115deg, var(--bg-deep) 0%, var(--bg) 55%, var(--bg-deep) 100%)" }}
      aria-labelledby="meaning-heading"
    >
      {/*
        Ambient light.

        Two slow, offset accent glows sit behind the content so the section
        has depth without a photograph behind it. They are purely decorative,
        aria-hidden, and switched off under reduced-motion — the drift is the
        only thing here that moves on its own.
      */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -start-[18%] top-[-12%] size-[46rem] rounded-full blur-[120px] opacity-60 animate-[lux-drift_30s_ease-in-out_infinite] motion-reduce:animate-none"
          style={{ background: "radial-gradient(circle, var(--accent-soft) 0%, transparent 68%)" }}
        />
        <div
          className="absolute -end-[14%] bottom-[-18%] size-[38rem] rounded-full blur-[130px] opacity-40 animate-[lux-drift_38s_ease-in-out_infinite_reverse] motion-reduce:animate-none"
          style={{ background: "radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)" }}
        />
      </div>

      <div className="shell relative">
        {/* ── editorial intro ─────────────────────────────────────────── */}
        <Reveal className="mx-auto max-w-[54ch] text-center">
          <div className="mb-6 flex items-center justify-center gap-4">
            <span className="h-px w-10 bg-[var(--line-strong)]" aria-hidden />
            <p className="eyebrow text-[var(--accent)]">
              {L("The meaning behind the piece", "المعنى خلف القطعة")}
            </p>
            <span className="h-px w-10 bg-[var(--line-strong)]" aria-hidden />
          </div>
          <h2 id="meaning-heading" className="display-xl">
            {t("section.discovery")}
          </h2>
          <p className="lede mx-auto mt-5 text-center">
            {L(
              "Find a piece that says what words sometimes cannot. Two questions, a considered selection — nothing to sign up for.",
              "اعثري على قطعة تقول ما تعجز عنه الكلمات أحياناً. سؤالان، واختيار مدروس — دون أي تسجيل.",
            )}
          </p>
        </Reveal>

        <div className="mx-auto mt-12 max-w-[1180px] sm:mt-14">
          {/* ── step rail: numbered, and every earlier step is navigable ── */}
          <nav aria-label={L("Discovery progress", "خطوات الاكتشاف")} className="mb-9">
            <ol className="flex items-center justify-center gap-2 sm:gap-4">
              {steps.map((item, index) => {
                const done = item.id < step;
                const current = item.id === step;
                const reachable = item.id < step;
                return (
                  <li key={item.id} className="flex items-center gap-2 sm:gap-4">
                    <button
                      type="button"
                      onClick={() => reachable && setStep(item.id)}
                      disabled={!reachable}
                      aria-current={current ? "step" : undefined}
                      className={cn(
                        "group flex items-center gap-2.5 border px-3 py-2 text-[0.6rem] uppercase tracking-[0.18em] transition-all duration-400 sm:px-4",
                        current
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]"
                          : done
                            ? "border-[var(--line-strong)] text-[var(--ink-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                            : "border-[var(--line)] text-[var(--muted)]",
                        !reachable && !current && "cursor-default",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-5 shrink-0 place-items-center rounded-full border text-[0.55rem] tabular-nums transition-colors",
                          done
                            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                            : current
                              ? "border-[var(--accent)] text-[var(--accent)]"
                              : "border-[var(--line-strong)] text-[var(--muted)]",
                        )}
                        aria-hidden
                      >
                        {done ? <Check className="size-2.5" strokeWidth={3} /> : index + 1}
                      </span>
                      <span className="hidden sm:inline">{item.label}</span>
                      <span className="sm:hidden">{index + 1}</span>
                    </button>
                    {index < steps.length - 1 && (
                      <span
                        aria-hidden
                        className={cn(
                          "h-px w-5 transition-colors duration-500 sm:w-10",
                          done ? "bg-[var(--accent)]" : "bg-[var(--line-strong)]",
                        )}
                      />
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>

          {/* ── step one: the moment ──────────────────────────────────── */}
          {step === 1 && (
            <div className="animate-fade-up">
              <p className="mb-6 text-center font-[family-name:var(--font-display)] text-[1.35rem] italic text-[var(--ink-soft)]">
                {L("What are you celebrating?", "ما المناسبة التي تحتفلين بها؟")}
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {OCCASIONS.map((item, index) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setOccasion(item.key);
                      setStep(2);
                    }}
                    aria-pressed={occasion === item.key}
                    className={cn(
                      "group relative isolate flex min-h-[128px] flex-col justify-between overflow-hidden border p-4 text-start sm:min-h-[142px]",
                      "transition-[border-color,transform] duration-400 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0",
                      occasion === item.key
                        ? "border-[var(--accent)]"
                        : "border-[var(--line)] hover:border-[var(--accent)]",
                    )}
                  >
                    {/* accent panel sweeps up from the floor of the card */}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-0 -z-10 bg-[var(--accent-soft)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                        occasion === item.key
                          ? "translate-y-0"
                          : "translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0",
                      )}
                    />
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-[0.55rem] tabular-nums tracking-[0.22em] text-[var(--accent)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        aria-hidden
                        className="translate-y-1 opacity-0 transition-all duration-400 group-hover:translate-y-0 group-hover:opacity-100"
                      >
                        <ArrowRight className="size-3.5 text-[var(--accent)] rtl:-scale-x-100" strokeWidth={1.6} />
                      </span>
                    </span>
                    <span className="mt-4 block">
                      <span className="block font-[family-name:var(--font-display)] text-[1.12rem] leading-tight">
                        {locale === "ar" && item.labelAr ? item.labelAr : item.label}
                      </span>
                      <span className="mt-2 block text-[0.66rem] leading-relaxed text-[var(--muted)]">
                        {locale === "ar" && item.copyAr ? item.copyAr : item.copy}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-7 text-center">
                <Link href="/shop" className="link-line text-[0.62rem] text-[var(--muted)] hover:text-[var(--accent)]">
                  {L("Skip — browse everything", "تخطَّ — تصفّحي كل شيء")}
                </Link>
              </div>
            </div>
          )}

          {/* ── step two: the style ───────────────────────────────────── */}
          {step === 2 && (
            <div className="animate-fade-up">
              <p className="mb-6 text-center font-[family-name:var(--font-display)] text-[1.35rem] italic text-[var(--ink-soft)]">
                {L("And what style feels right?", "وأي أسلوب يناسبك؟")}
              </p>
              <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
                {STYLES.map((item, index) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setStyle(item.key);
                      setStep(3);
                    }}
                    aria-pressed={style === item.key}
                    className={cn(
                      "group relative isolate flex min-h-[128px] flex-col justify-between overflow-hidden border p-4 text-start sm:min-h-[142px]",
                      "transition-[border-color,transform] duration-400 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0",
                      style === item.key
                        ? "border-[var(--accent)]"
                        : "border-[var(--line)] hover:border-[var(--accent)]",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-0 -z-10 bg-[var(--accent-soft)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                        style === item.key
                          ? "translate-y-0"
                          : "translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0",
                      )}
                    />
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-[0.55rem] tabular-nums tracking-[0.22em] text-[var(--accent)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        aria-hidden
                        className="translate-y-1 opacity-0 transition-all duration-400 group-hover:translate-y-0 group-hover:opacity-100"
                      >
                        <ArrowRight className="size-3.5 text-[var(--accent)] rtl:-scale-x-100" strokeWidth={1.6} />
                      </span>
                    </span>
                    <span className="mt-4 block">
                      <span className="block font-[family-name:var(--font-display)] text-[1.12rem] leading-tight">
                        {locale === "ar" && item.labelAr ? item.labelAr : item.label}
                      </span>
                      <span className="mt-2 block text-[0.66rem] leading-relaxed text-[var(--muted)]">
                        {locale === "ar" && item.copyAr ? item.copyAr : item.copy}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-6">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="link-line text-[0.62rem] text-[var(--muted)] hover:text-[var(--accent)]"
                >
                  <ArrowLeft className="size-3.5 rtl:-scale-x-100" />
                  {L("Back", "رجوع")}
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="link-line text-[0.62rem] text-[var(--accent)]"
                >
                  {L("Show me pieces", "أرني القطع")}
                  <ArrowRight className="size-3.5 rtl:-scale-x-100" />
                </button>
              </div>
            </div>
          )}

          {/* ── step three: the selection ─────────────────────────────── */}
          {step === 3 && (
            <div className="animate-fade-up">
              <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b pb-4" style={{ borderColor: "var(--line)" }}>
                <div className="flex flex-wrap items-center gap-2">
                  <Wand2 className="size-3.5 text-[var(--accent)]" strokeWidth={1.6} aria-hidden />
                  {chosenOccasion ? (
                    <span className="border px-2.5 py-1 text-[0.58rem] uppercase tracking-[0.16em] text-[var(--ink-soft)]" style={{ borderColor: "var(--line-strong)" }}>
                      {locale === "ar" && chosenOccasion.labelAr ? chosenOccasion.labelAr : chosenOccasion.label}
                    </span>
                  ) : (
                    <span className="text-[0.58rem] uppercase tracking-[0.16em] text-[var(--muted)]">
                      {L("Any moment", "أي مناسبة")}
                    </span>
                  )}
                  {chosenStyle && (
                    <span className="border px-2.5 py-1 text-[0.58rem] uppercase tracking-[0.16em] text-[var(--ink-soft)]" style={{ borderColor: "var(--line-strong)" }}>
                      {locale === "ar" && chosenStyle.labelAr ? chosenStyle.labelAr : chosenStyle.label}
                    </span>
                  )}
                  <span className="text-[0.58rem] uppercase tracking-[0.16em] text-[var(--accent)]" aria-live="polite">
                    {matches.length} {matches.length === 1 ? L("piece", "قطعة") : L("pieces", "قطع")}
                  </span>
                </div>
                <div className="flex items-center gap-5">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="link-line text-[0.62rem] text-[var(--muted)] hover:text-[var(--accent)]"
                  >
                    <ArrowLeft className="size-3 rtl:-scale-x-100" />
                    {L("Back", "رجوع")}
                  </button>
                  <button
                    type="button"
                    onClick={restart}
                    className="link-line text-[0.62rem] text-[var(--muted)] hover:text-[var(--accent)]"
                  >
                    <RotateCcw className="size-3 rtl:-scale-x-100" />
                    {L("Restart", "من جديد")}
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
                  <p className="font-[family-name:var(--font-display)] text-2xl">
                    {L("Nothing in the studio matches that pairing yet.", "لا يوجد في الاستوديو ما يطابق هذا الاختيار بعد.")}
                  </p>
                  <p className="mx-auto mt-2 max-w-[40ch] text-sm text-[var(--muted)]">
                    {L(
                      "The catalogue is deliberately small. Browse everything, or write to the studio and we will suggest something — or make it.",
                      "الكتالوج صغير عن قصد. تصفّحي كل شيء، أو راسلي الاستوديو وسنقترح شيئاً — أو نصنعه.",
                    )}
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link href="/shop" className="btn btn-solid btn-sm">
                      {L("Browse all jewellery", "تصفّحي كل المجوهرات")}
                    </Link>
                    <Link href="/contact" className="btn btn-ghost btn-sm">
                      {L("Ask the studio", "اسألي الاستوديو")}
                    </Link>
                  </div>
                </div>
              )}

              <p className="mt-8 text-center text-[0.66rem] text-[var(--muted)]">
                {L(
                  "Suggestions are matched from the live catalogue by occasion and collection — a rule-based guide, not machine learning.",
                  "تُطابق الاقتراحات من الكتالوج المباشر حسب المناسبة والمجموعة — دليل قائم على قواعد، وليس تعلّماً آلياً.",
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
