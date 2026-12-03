"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Article } from "@/lib/store-types";
import { useI18n } from "@/lib/i18n/provider";
import { Reveal } from "@/components/brand/reveal";
import { formatDate } from "@/lib/utils";

export function JournalPreview({ articles }: { articles: Article[] }) {
  const { locale, t } = useI18n();
  if (articles.length === 0) return null;
  const [lead, ...rest] = articles;

  return (
    <section className="shell py-20 sm:py-28" aria-labelledby="journal-heading" id="journal">
      <Reveal className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-4 text-[var(--accent)]">{t("nav.journal")}</p>
          <h2 id="journal-heading" className="display-xl max-w-[20ch]">
            {locale === "ar"
              ? "نظرة أقرب إلى عالم المجوهرات."
              : "A closer look at the world of jewellery."}
          </h2>
        </div>
        <Link href="/journal" className="link-line self-start text-[var(--ink-soft)] hover:text-[var(--accent)] sm:self-auto">
          {locale === "ar" ? "كل المقالات" : "All stories"}
          <ArrowUpRight className="size-3.5" />
        </Link>
      </Reveal>

      <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        <Reveal>
          <Link href={`/journal/${lead.slug}`} className="group block">
            <div className="relative aspect-[16/11] overflow-hidden" style={{ background: "var(--surface)" }}>
              {lead.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={lead.image}
                  alt={lead.imageAlt ?? ""}
                  className="size-full object-cover transition-transform duration-[1400ms] group-hover:scale-[1.04]"
                  loading="lazy"
                  width={1200}
                  height={825}
                />
              )}
            </div>
            <div className="mt-5 flex items-center gap-3 text-[0.62rem] uppercase tracking-[0.18em] text-[var(--muted)]">
              <span className="text-[var(--accent)]">{lead.category}</span>
              <span aria-hidden>·</span>
              <time dateTime={lead.publishedAt}>{formatDate(lead.publishedAt)}</time>
              <span aria-hidden>·</span>
              <span>{lead.readingTime} min read</span>
            </div>
            <h3 className="mt-3 max-w-[30ch] font-[family-name:var(--font-display)] text-[1.65rem] leading-[1.12] transition-colors group-hover:text-[var(--accent)] sm:text-[2rem]">
              {lead.title}
            </h3>
            <p className="mt-3 max-w-[52ch] text-[0.86rem] leading-relaxed text-[var(--muted)]">{lead.excerpt}</p>
            <span className="link-line mt-5 text-[var(--accent)]">
              Read article
              <ArrowUpRight className="size-3.5" />
            </span>
          </Link>
        </Reveal>

        <div className="flex flex-col divide-y" style={{ borderColor: "var(--line)" }}>
          {rest.slice(0, 3).map((article, index) => (
            <Reveal key={article.id} delay={index * 90} className="py-6 first:pt-0">
              <Link href={`/journal/${article.slug}`} className="group flex gap-5">
                <div className="relative aspect-square w-24 shrink-0 overflow-hidden sm:w-32" style={{ background: "var(--surface)" }}>
                  {article.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={article.image}
                      alt={article.imageAlt ?? ""}
                      className="size-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                      loading="lazy"
                      width={240}
                      height={240}
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[0.6rem] uppercase tracking-[0.18em] text-[var(--accent)]">{article.category}</p>
                  <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-[1.15rem] leading-snug transition-colors group-hover:text-[var(--accent)]">
                    {article.title}
                  </h3>
                  <p className="mt-1.5 text-[0.72rem] text-[var(--muted)]">
                    {formatDate(article.publishedAt)} · {article.readingTime} min read
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
