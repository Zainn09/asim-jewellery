import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { loadStore, publishedArticles } from "@/lib/db";
import { Breadcrumbs, breadcrumbSchema } from "@/components/site/breadcrumbs";
import { absoluteUrl, formatDate } from "@/lib/utils";

export async function generateStaticParams() {
  const store = await loadStore();
  return publishedArticles(store).map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const store = await loadStore();
  const article = publishedArticles(store).find((item) => item.slug === slug);
  if (!article) notFound();

  return {
    title: article.seoTitle ?? article.title,
    description: article.seoDescription ?? article.excerpt,
    alternates: { canonical: `/journal/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedAt,
      url: absoluteUrl(`/journal/${article.slug}`),
      images: article.image ? [{ url: article.image, alt: article.imageAlt ?? article.title }] : undefined,
    },
  };
}

/**
 * Minimal, safe renderer for the studio's markdown.
 *
 * It handles headings, paragraphs and inline links. Links matter here for
 * more than typography: journal articles are the main place the studio can
 * point readers at a collection or a care guide from inside body copy, and
 * search engines follow that context. The parser is deliberately narrow —
 * only `[label](/internal-path)` is recognised, and only for same-site paths,
 * so article bodies can never emit an off-site or script URL.
 */
const INLINE_LINK = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;

function InlineText({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  for (const match of text.matchAll(INLINE_LINK)) {
    const start = match.index ?? 0;
    if (start > cursor) parts.push(text.slice(cursor, start));
    parts.push(
      <Link
        key={`${start}-${match[2]}`}
        href={match[2]}
        className="text-[var(--ink)] underline decoration-[var(--accent)] decoration-1 underline-offset-4 transition-colors hover:text-[var(--accent)]"
      >
        {match[1]}
      </Link>,
    );
    cursor = start + match[0].length;
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return <>{parts}</>;
}

function Prose({ content }: { content: string }) {
  const blocks = content.split(/\n{2,}/);
  return (
    <div className="space-y-5">
      {blocks.map((block, index) => {
        if (block.startsWith("## ")) {
          return (
            <h2 key={index} className="display-md pt-4">
              {block.replace(/^##\s+/, "")}
            </h2>
          );
        }
        return (
          <p key={index} className="text-[0.98rem] leading-[1.85] text-[var(--ink-soft)]">
            <InlineText text={block} />
          </p>
        );
      })}
    </div>
  );
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = await loadStore();
  const articles = publishedArticles(store);
  const article = articles.find((item) => item.slug === slug);
  if (!article) notFound();

  const related = articles.filter((item) => item.id !== article.id).slice(0, 2);
  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Journal", href: "/journal" },
    { label: article.title },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    image: article.image ? [absoluteUrl(article.image)] : undefined,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: { "@type": "Organization", name: "Asim Jewellery Studio" },
    publisher: {
      "@type": "Organization",
      name: "Asim Jewellery Studio",
      logo: { "@type": "ImageObject", url: absoluteUrl("/brand/monogram.png") },
    },
    mainEntityOfPage: absoluteUrl(`/journal/${article.slug}`),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(crumbs, absoluteUrl("/"))) }}
      />

      <article>
        <header className="shell-tight pt-10 sm:pt-14">
          <Breadcrumbs items={crumbs} />
          <div className="mt-7 flex items-center gap-3 text-[0.62rem] uppercase tracking-[0.18em] text-[var(--muted)]">
            <Link href={`/journal?category=${encodeURIComponent(article.category)}`} className="text-[var(--accent)]">
              {article.category}
            </Link>
            <span aria-hidden>·</span>
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
            <span aria-hidden>·</span>
            <span>{article.readingTime} min read</span>
          </div>
          <h1 className="display-xl mt-4 max-w-[24ch]">{article.title}</h1>
          <p className="lede mt-5">{article.excerpt}</p>
        </header>

        {article.image && (
          <div className="shell mt-9">
            <div className="relative aspect-[16/9] overflow-hidden" style={{ background: "var(--surface)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.image}
                alt={article.imageAlt ?? article.title}
                className="size-full object-cover"
                fetchPriority="high"
                width={1600}
                height={900}
              />
            </div>
          </div>
        )}

        <div className="shell-tight py-12">
          <Prose content={article.content} />

          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t pt-6" style={{ borderColor: "var(--line)" }}>
            <Link href="/journal" className="link-line text-[var(--muted)] hover:text-[var(--accent)]">
              <ArrowLeft className="size-3.5" />
              All stories
            </Link>
            <Link href="/shop" className="btn btn-ghost btn-sm">
              Shop the pieces
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="border-t py-14" style={{ borderColor: "var(--line)", background: "var(--bg-deep)" }} aria-labelledby="related-stories">
          <div className="shell-tight">
            <h2 id="related-stories" className="display-md mb-7">
              More from the journal
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {related.map((item) => (
                <Link key={item.id} href={`/journal/${item.slug}`} className="group block">
                  <div className="relative aspect-[16/10] overflow-hidden" style={{ background: "var(--surface)" }}>
                    {item.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.image}
                        alt={item.imageAlt ?? ""}
                        className="size-full object-cover transition-transform duration-1000 group-hover:scale-105"
                        loading="lazy"
                        width={900}
                        height={560}
                      />
                    )}
                  </div>
                  <p className="mt-3 text-[0.6rem] uppercase tracking-[0.18em] text-[var(--accent)]">{item.category}</p>
                  <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-[1.3rem] transition-colors group-hover:text-[var(--accent)]">
                    {item.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
