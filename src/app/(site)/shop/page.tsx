import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { hydrateProduct, listProducts, loadStore, type ProductQuery } from "@/lib/db";
import { ProductCard } from "@/components/commerce/product-card";
import { ProductFilters } from "@/components/commerce/product-filters";
import { SortSelect } from "@/components/commerce/sort-select";
import { Breadcrumbs, breadcrumbSchema } from "@/components/site/breadcrumbs";
import { absoluteUrl } from "@/lib/utils";
import { getI18n } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Shop all jewellery",
  description:
    "Every piece currently in the Asim Jewellery Studio catalogue — rings, necklaces, earrings, bracelets, bangles, pendants, sets and statement pieces. Filter by material, stone, occasion and price.",
  alternates: { canonical: "/shop" },
};

type SearchParams = Record<string, string | string[] | undefined>;

function asArray(value: string | string[] | undefined) {
  if (!value) return undefined;
  return Array.isArray(value) ? value : [value];
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { price: money, t, locale } = await getI18n();
  const params = await searchParams;
  const store = await loadStore();

  const page = Number(asArray(params.page)?.[0] ?? 1) || 1;
  const sort = (asArray(params.sort)?.[0] ?? "featured") as ProductQuery["sort"];

  const query: ProductQuery = {
    category: asArray(params.category),
    collection: asArray(params.collection),
    material: asArray(params.material),
    gemstone: asArray(params.gemstone),
    colour: asArray(params.colour),
    occasion: asArray(params.occasion),
    badges: asArray(params.badge),
    availability: asArray(params.availability)?.[0] as ProductQuery["availability"],
    minPrice: asArray(params.min)?.[0] ? Number(asArray(params.min)?.[0]) : undefined,
    maxPrice: asArray(params.max)?.[0] ? Number(asArray(params.max)?.[0]) : undefined,
    q: asArray(params.q)?.[0],
    sort,
    page,
    perPage: 12,
  };

  const result = listProducts(store, query);
  const products = result.items.map((product) => hydrateProduct(store, product));

  const crumbs = [{ label: "Home", href: "/" }, { label: "Shop" }];
  const activeCategoryName = query.category
    ?.map((slug) => store.categories.find((category) => category.slug === slug)?.name)
    .filter(Boolean)
    .join(", ");

  const buildHref = (targetPage: number) => {
    const next = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (key === "page" || value == null) continue;
      if (Array.isArray(value)) value.forEach((item) => next.append(key, item));
      else next.set(key, value);
    }
    if (targetPage > 1) next.set("page", String(targetPage));
    return next.toString() ? `/shop?${next.toString()}` : "/shop";
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(crumbs, absoluteUrl("/"))) }}
      />

      <header className="shell pb-8 pt-10 sm:pt-14">
        <Breadcrumbs items={crumbs} />
        <div className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow mb-3 text-[var(--accent)]">The catalogue</p>
            <h1 className="display-xl max-w-[18ch]">
              {query.q ? (
                <>
                  Results for <span className="italic-accent text-[var(--accent)]">“{query.q}”</span>
                </>
              ) : activeCategoryName ? (
                <>{activeCategoryName}</>
              ) : (
                <>
                  Every piece,
                  <span className="italic-accent text-[var(--accent)]"> in one place.</span>
                </>
              )}
            </h1>
            <p className="lede mt-4">
              {result.total > 0
                ? locale === "ar"
                  ? `${result.total} قطعة متوفرة في الاستوديو. الأسعار شاملة الضريبة، والتوصيل مجاني فوق ${money(20000)}.`
                  : `${result.total} ${result.total === 1 ? "piece" : "pieces"} currently in the studio. Prices include tax; delivery is complimentary above ${money(20000)}.`
                : "Nothing matches that combination yet — the catalogue is deliberately small."}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-[0.62rem] uppercase tracking-[0.16em] text-[var(--muted)] sm:inline">Sort</span>
            <SortSelect />
          </div>
        </div>
      </header>

      <div className="shell pb-20">
        <div className="grid gap-10 lg:grid-cols-[250px_1fr] lg:gap-12">
          <ProductFilters facets={result.facets} total={result.total} />

          <div>
            {products.length > 0 ? (
              <>
                <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-3">
                  {products.map((product, index) => (
                    <ProductCard key={product.id} product={product} priority={index < 3} />
                  ))}
                </div>

                {result.pages > 1 && (
                  <nav aria-label="Pagination" className="mt-14 flex items-center justify-center gap-1.5">
                    {page > 1 && (
                      <Link href={buildHref(page - 1)} className="btn btn-ghost btn-sm" rel="prev" aria-label="Previous page">
                        <ArrowLeft className="size-3.5" />
                      </Link>
                    )}
                    {Array.from({ length: result.pages }, (_, index) => index + 1).map((number) => (
                      <Link
                        key={number}
                        href={buildHref(number)}
                        aria-current={number === page ? "page" : undefined}
                        className="grid size-9 place-items-center border text-[0.72rem] transition-colors"
                        style={{
                          borderColor: number === page ? "var(--accent)" : "var(--line)",
                          background: number === page ? "var(--accent)" : "transparent",
                          color: number === page ? "var(--accent-ink)" : "var(--ink)",
                        }}
                      >
                        {number}
                      </Link>
                    ))}
                    {page < result.pages && (
                      <Link href={buildHref(page + 1)} className="btn btn-ghost btn-sm" rel="next" aria-label="Next page">
                        <ArrowRight className="size-3.5" />
                      </Link>
                    )}
                  </nav>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center border py-20 text-center" style={{ borderColor: "var(--line)" }}>
                <p className="font-[family-name:var(--font-display)] text-3xl">No pieces match those filters</p>
                <p className="mx-auto mt-3 max-w-[40ch] text-sm leading-relaxed text-[var(--muted)]">
                  Try removing a filter, widening the price range, or browsing everything the studio currently makes.
                </p>
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <Link href="/shop" className="btn btn-solid btn-sm">
                    Clear filters
                  </Link>
                  <Link href="/contact" className="btn btn-ghost btn-sm">
                    Ask the studio
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
