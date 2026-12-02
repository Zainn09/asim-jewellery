import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { featuredCollections, hydrateProduct, loadStore, publishedProducts } from "@/lib/db";
import { ProductCard } from "@/components/commerce/product-card";
import { Breadcrumbs, breadcrumbSchema } from "@/components/site/breadcrumbs";
import { Reveal } from "@/components/brand/reveal";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Six ways into Asim Jewellery Studio — Signature, Everyday Elegance, Bridal, Gemstone, Personalised and Limited Edition. Each collection is built around a different way of wearing silver.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage() {
  const store = await loadStore();
  const collections = featuredCollections(store);
  const products = publishedProducts(store).map((product) => hydrateProduct(store, product));

  const crumbs = [{ label: "Home", href: "/" }, { label: "Collections" }];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(crumbs, absoluteUrl("/"))) }}
      />

      <header className="shell pb-10 pt-10 sm:pt-14">
        <Breadcrumbs items={crumbs} />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <p className="eyebrow mb-4 text-[var(--accent)]">The Collections</p>
            <h1 className="display-xl max-w-[20ch]">
              Six ways into
              <span className="italic-accent text-[var(--accent)]"> the house.</span>
            </h1>
          </div>
          <p className="lede">
            Each collection begins with a way of wearing silver rather than a product type — bridal, everyday, gemstone,
            personalised. Explore them, or start with a form and filter from there.
          </p>
        </div>
      </header>

      <div className="shell pb-20">
        <div className="space-y-2">
          {collections.map((collection, index) => {
            const items = products.filter((product) => product.collectionId === collection.id);
            const preview = items.slice(0, 3);
            return (
              <Reveal key={collection.id} delay={index * 50}>
                <article
                  className="group grid gap-6 border p-4 sm:p-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-center"
                  style={{ borderColor: "var(--line)" }}
                >
                  <Link href={`/collections/${collection.slug}`} className="relative block overflow-hidden" aria-label={collection.name}>
                    <div className="relative aspect-[16/10] overflow-hidden" style={{ background: "var(--surface)" }}>
                      {collection.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={collection.image}
                          alt=""
                          className="size-full object-cover transition-transform duration-[1300ms] group-hover:scale-[1.04]"
                          loading="lazy"
                          width={1120}
                          height={700}
                        />
                      ) : (
                        <div
                          className="grid size-full place-items-center"
                          style={{ background: "radial-gradient(120% 100% at 25% 10%, var(--surface), var(--bg-deep))" }}
                        >
                          <span className="font-[family-name:var(--font-display)] text-6xl text-[var(--line-strong)]">
                            {collection.name.slice(0, 1)}
                          </span>
                        </div>
                      )}
                    </div>
                  </Link>

                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <Link href={`/collections/${collection.slug}`}>
                        <h2 className="display-md transition-colors group-hover:text-[var(--accent)]">{collection.name}</h2>
                      </Link>
                      <span className="shrink-0 text-[0.6rem] uppercase tracking-[0.16em] text-[var(--muted)]">
                        {items.length} {items.length === 1 ? "piece" : "pieces"}
                      </span>
                    </div>
                    {collection.tagline && (
                      <p className="mt-1 font-[family-name:var(--font-display)] text-[0.95rem] italic text-[var(--accent)]">
                        {collection.tagline}
                      </p>
                    )}
                    <p className="mt-3 max-w-[52ch] text-[0.84rem] leading-relaxed text-[var(--muted)]">
                      {collection.description}
                    </p>

                    {preview.length > 0 && (
                      <div className="mt-5 grid grid-cols-3 gap-2.5 sm:max-w-[320px]">
                        {preview.map((product) => (
                          <Link key={product.id} href={`/products/${product.slug}`} className="group/item block" aria-label={product.name}>
                            <div className="relative aspect-square overflow-hidden" style={{ background: "var(--surface)" }}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={product.images[0]?.url}
                                alt={product.images[0]?.alt ?? product.name}
                                className="size-full object-cover transition-transform duration-700 group-hover/item:scale-105"
                                loading="lazy"
                                width={200}
                                height={200}
                              />
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}

                    <Link href={`/collections/${collection.slug}`} className="link-line mt-6 text-[var(--accent)]">
                      Explore collection
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {products.filter((product) => product.featured).length > 0 && (
          <section className="mt-20">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow mb-3 text-[var(--accent)]">Across the house</p>
                <h2 className="display-md">Pieces we keep coming back to</h2>
              </div>
              <Link href="/shop" className="link-line text-[var(--ink-soft)] hover:text-[var(--accent)]">
                Shop all
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
              {products
                .filter((product) => product.featured)
                .slice(0, 4)
                .map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
