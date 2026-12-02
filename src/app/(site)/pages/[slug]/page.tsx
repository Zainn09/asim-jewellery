import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { EDITORIAL_PAGES, findPage } from "@/data/pages";
import { Breadcrumbs, breadcrumbSchema } from "@/components/site/breadcrumbs";
import { Reveal } from "@/components/brand/reveal";
import { absoluteUrl } from "@/lib/utils";

export function generateStaticParams() {
  return EDITORIAL_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = findPage(slug);
  if (!page) return { title: "Page not found" };
  return {
    title: page.seoTitle,
    description: page.seoDescription,
    alternates: { canonical: `/pages/${page.slug}` },
    openGraph: {
      title: page.seoTitle,
      description: page.seoDescription,
      url: absoluteUrl(`/pages/${page.slug}`),
      images: page.heroImage ? [{ url: page.heroImage }] : undefined,
    },
  };
}

export default async function EditorialPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = findPage(slug);
  if (!page) notFound();

  const crumbs = [{ label: "Home", href: "/" }, { label: page.title }];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(crumbs, absoluteUrl("/"))) }}
      />

      <header className="shell pb-10 pt-10 sm:pt-14">
        <Breadcrumbs items={crumbs} />
        <div className="mt-7 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="eyebrow mb-4 text-[var(--accent)]">{page.eyebrow}</p>
            <h1 className="display-xl max-w-[20ch]">{page.headline}</h1>
          </div>
          <p className="lede">{page.intro}</p>
        </div>
      </header>

      {page.heroImage && (
        <div className="shell">
          <div className="relative aspect-[16/7] overflow-hidden" style={{ background: "var(--surface)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={page.heroImage}
              alt={page.heroAlt ?? ""}
              className="size-full object-cover"
              fetchPriority="high"
              width={1600}
              height={700}
            />
          </div>
        </div>
      )}

      <div className="shell-tight py-14">
        <div className="space-y-14">
          {page.sections.map((section, index) => (
            <Reveal key={section.title} as="section" delay={(index % 2) * 60}>
              <div className="grid gap-6 sm:grid-cols-[0.36fr_1fr] sm:gap-10">
                <div>
                  {section.eyebrow && <p className="eyebrow text-[var(--accent)]">{section.eyebrow}</p>}
                  <h2 className="display-md mt-2 max-w-[16ch]">{section.title}</h2>
                </div>
                <div className="space-y-4">
                  {section.body.map((paragraph, paragraphIndex) => (
                    <p key={paragraphIndex} className="max-w-[62ch] text-[0.95rem] leading-[1.85] text-[var(--ink-soft)]">
                      {paragraph}
                    </p>
                  ))}
                  {section.quote && (
                    <blockquote className="border-l-2 pl-5 font-[family-name:var(--font-display)] text-[1.35rem] italic leading-snug text-[var(--accent)]" style={{ borderColor: "var(--accent)" }}>
                      {section.quote}
                    </blockquote>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {page.cta && (
          <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t pt-8" style={{ borderColor: "var(--line)" }}>
            <Link href={page.cta.href} className="btn btn-solid group">
              {page.cta.label}
              <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <nav aria-label="More from the house" className="flex flex-wrap gap-x-5 gap-y-2">
              {EDITORIAL_PAGES.filter((item) => item.slug !== page.slug)
                .slice(0, 4)
                .map((item) => (
                  <Link key={item.slug} href={`/pages/${item.slug}`} className="link-line text-[0.62rem] text-[var(--muted)] hover:text-[var(--accent)]">
                    {item.title}
                  </Link>
                ))}
            </nav>
          </div>
        )}
      </div>
    </>
  );
}
