import type { Metadata } from "next";
import Link from "next/link";
import { hydrateProduct, listProducts, loadStore } from "@/lib/db";
import { ProductCard } from "@/components/commerce/product-card";
import { Breadcrumbs } from "@/components/site/breadcrumbs";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}): Promise<Metadata> {
  const { q } = await searchParams;
  return {
    title: q ? `Search: ${q}` : "Search",
    description: "Search the Asim Jewellery Studio catalogue by name, material, stone or occasion.",
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const term = (q ?? "").trim();
  const store = await loadStore();

  const result = term
    ? listProducts(store, { q: term, perPage: 60 })
    : { items: [], total: 0, pages: 1, page: 1, perPage: 60, facets: null };
  const products = result.items.map((product) => hydrateProduct(store, product));

  return (
    <div className="shell py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Search" }]} />
      <div className="mt-6">
        <p className="eyebrow mb-3 text-[var(--accent)]">Search results</p>
        <h1 className="display-xl">
          {term ? (
            <>
              “{term}”<span className="ml-3 align-middle text-[0.26em] uppercase tracking-[0.16em] text-[var(--muted)]">
                {result.total} {result.total === 1 ? "piece" : "pieces"}
              </span>
            </>
          ) : (
            "What are you looking for?"
          )}
        </h1>
      </div>

      {products.length > 0 ? (
        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index < 4} />
          ))}
        </div>
      ) : (
        <div className="mt-10 border py-20 text-center" style={{ borderColor: "var(--line)" }}>
          <p className="font-[family-name:var(--font-display)] text-2xl">
            {term ? `Nothing matched “${term}”` : "Enter a search term to begin."}
          </p>
          <p className="mx-auto mt-2 max-w-[40ch] text-sm text-[var(--muted)]">
            Try a material, a stone or an occasion — “pearl”, “bridal”, “engraved”. Or browse the whole catalogue.
          </p>
          <Link href="/shop" className="btn btn-solid btn-sm mt-6">
            Browse all jewellery
          </Link>
        </div>
      )}
    </div>
  );
}
