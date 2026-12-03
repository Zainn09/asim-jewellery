import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { loadStore, publishedArticles } from "@/lib/db";
import { Breadcrumbs, breadcrumbSchema } from "@/components/site/breadcrumbs";
import { Reveal } from "@/components/brand/reveal";
import { absoluteUrl, formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Journal",
  description:
    "Styling guides, care notes, gemstone stories and collection notes from the Asim Jewellery Studio bench in Muscat.",
  alternates: { canonical: "/journal" },
};

export default async function JournalPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const store = await loadStore();
  const all = publishedArticles(store);
  const categories = [...new Set(all.map((article) => article.category))];
  const articles = category ? all.filter((article) => article.category === category) : all;
  const [lead, ...rest] = articles;
  const crumbs = [{ label: "Home", href: "/" }, { label: "Journal" }];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(crumbs, absoluteUrl("/"))) }}
      />

      <header className="shell pb-8 pt-10 sm:pt-14">
        <Breadcrumbs items={crumbs} />
        <div className="mt-6 max-w-[46rem]">
          <p className="eyebrow mb-4 text-[var(--accent)]">The Journal</p>
          <h1 className="display-xl">
            A closer look at the
            <span className="italic-accent text-[var(--accent)]"> world of jewellery.</span>
          </h1>
          <p className="lede mt-5">
            Notes from the bench — how to wear pieces together, how to care for them, and what happens between a
            sketch and a finished object.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          <Link
            href="/journal"
            className="border px-3 py-1.5 text-[0.64rem] uppercase tracking-[0.14em] transition-colors"
            style={{
              borderColor: !category ? "var(--accent)" : "var(--line-strong)",
              color: !category ? "var(--accent)" : "var(--muted)",
            }}
          >
            All
          </Link>
          {categories.map((item) => (
            <Link
              key={item}
              href={`/journal?category=${encodeURIComponent(item)}`}
              className="border px-3 py-1.5 text-[0.64rem] uppercase tracking-[0.14em] transition-colors"
              style={{
                borderColor: category === item ? "var(--accent)" : "var(--line-strong)",
                color: category === item ? "var(--accent)" : "var(--muted)",
              }}
            >
              {item}
            </Link>
          ))}
        </div>
      </header>

      <div className="shell pb-20">
        {articles.length === 0 ? (
          <div className="border py-20 text-center" style={{ borderColor: "var(--line)" }}>
            <p className="font-[family-name:var(--font-display)] text-2xl">No stories in this category yet.</p>
            <Link href="/journal" className="btn btn-ghost btn-sm mt-6">
              All stories
            </Link>
          </div>
        ) : (
          <>
            {lead && (
              <Reveal>
                <Link href={`/journal/${lead.slug}`} className="group grid gap-6 border-b pb-10 lg:grid-cols-[1.2fr_1fr] lg:items-center" style={{ borderColor: "var(--line)" }}>
                  <div className="relative aspect-[16/10] overflow-hidden" style={{ background: "var(--surface)" }}>
                    {lead.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={lead.image}
                        alt={lead.imageAlt ?? ""}
                        className="size-full object-cover transition-transform duration-[1400ms] group-hover:scale-[1.04]"
                        fetchPriority="high"
                        width={1200}
                        height={750}
                      />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-3 text-[0.6rem] uppercase tracking-[0.18em] text-[var(--muted)]">
                      <span className="text-[var(--accent)]">{lead.category}</span>
                      <span aria-hidden>·</span>
                      <time dateTime={lead.publishedAt}>{formatDate(lead.publishedAt)}</time>
                      <span aria-hidden>·</span>
                      <span>{lead.readingTime} min read</span>
                    </div>
                    <h2 className="mt-4 max-w-[24ch] font-[family-name:var(--font-display)] text-[1.9rem] leading-[1.08] transition-colors group-hover:text-[var(--accent)] sm:text-[2.4rem]">
                      {lead.title}
                    </h2>
                    <p className="mt-4 max-w-[52ch] text-[0.88rem] leading-relaxed text-[var(--muted)]">{lead.excerpt}</p>
                    <span className="link-line mt-6 text-[var(--accent)]">
                      Read article
                      <ArrowUpRight className="size-3.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            )}

            <div className="mt-10 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((article, index) => (
                <Reveal key={article.id} delay={index * 60}>
                  <Link href={`/journal/${article.slug}`} className="group block">
                    <div className="relative aspect-[4/3] overflow-hidden" style={{ background: "var(--surface)" }}>
                      {article.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={article.image}
                          alt={article.imageAlt ?? ""}
                          className="size-full object-cover transition-transform duration-[1300ms] group-hover:scale-[1.05]"
                          loading="lazy"
                          width={900}
                          height={675}
                        />
                      )}
                    </div>
                    <p className="mt-4 text-[0.6rem] uppercase tracking-[0.18em] text-[var(--accent)]">{article.category}</p>
                    <h3 className="mt-2 font-[family-name:var(--font-display)] text-[1.35rem] leading-snug transition-colors group-hover:text-[var(--accent)]">
                      {article.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-[0.82rem] leading-relaxed text-[var(--muted)]">{article.excerpt}</p>
                    <p className="mt-3 text-[0.64rem] text-[var(--muted)]">
                      {formatDate(article.publishedAt)} · {article.readingTime} min read
                    </p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
