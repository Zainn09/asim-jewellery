import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hydrateProduct, listProducts, loadStore } from "@/lib/db";
import { ProductCard } from "@/components/commerce/product-card";
import { Breadcrumbs, breadcrumbSchema } from "@/components/site/breadcrumbs";
import { absoluteUrl } from "@/lib/utils";

export async function generateStaticParams() {
  const store = await loadStore();
  return store.collections.map((collection) => ({ slug: collection.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const store = await loadStore();
  const collection = store.collections.find((item) => item.slug === slug);
  if (!collection) return { title: "Collection not found" };

  return {
    title: `${collection.name} — ${collection.tagline ?? "Collection"}`,
    description: collection.description?.slice(0, 155),
    alternates: { canonical: `/collections/${collection.slug}` },
    openGraph: {
      title: collection.name,
      description: collection.description,
      url: absoluteUrl(`/collections/${collection.slug}`),
      images: collection.image ? [{ url: collection.image }] : undefined,
    },
  };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = await loadStore();
  const collection = store.collections.find((item) => item.slug === slug);
  if (!collection) notFound();

  const result = listProducts(store, { collection: [collection.slug], perPage: 60, sort: "featured" });
  const products = result.items.map((product) => hydrateProduct(store, product));

  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Collections", href: "/collections" },
    { label: collection.name },
  ];

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: collection.name,
    description: collection.description,
    url: absoluteUrl(`/collections/${collection.slug}`),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(`/products/${product.slug}`),
        name: product.name,
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(crumbs, absoluteUrl("/"))) }}
      />

      <header className="relative overflow-hidden">
        <div className="relative flex min-h-[380px] items-end sm:min-h-[440px]">
          {collection.heroImage || collection.image ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={collection.heroImage ?? collection.image ?? ""}
                alt=""
                className="absolute inset-0 size-full object-cover"
                fetchPriority="high"
                width={1600}
                height={900}
              />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(12,11,9,0.88), rgba(12,11,9,0.35) 55%, rgba(12,11,9,0.5))" }} />
            </>
          ) : (
            <div
              className="absolute inset-0"
              style={{ background: "radial-gradient(120% 120% at 20% 0%, var(--surface) 0%, var(--bg-deep) 55%, var(--bg) 100%)" }}
            />
          )}

          <div className="shell relative w-full pb-10 pt-24">
            <div className={collection.image || collection.heroImage ? "text-[#f5f0e6]" : "text-[var(--ink)]"}>
              <Breadcrumbs items={crumbs} light={Boolean(collection.image || collection.heroImage)} />
              <p className="eyebrow mb-3 mt-5 text-[var(--accent)]">Collection · {products.length} pieces</p>
              <h1 className="display-xl max-w-[18ch]">{collection.name}</h1>
              {collection.tagline && (
                <p className="mt-2 font-[family-name:var(--font-display)] text-[1.2rem] italic opacity-80">{collection.tagline}</p>
              )}
              <p className="mt-4 max-w-[52ch] text-[0.9rem] leading-relaxed opacity-85">{collection.description}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="shell py-14">
        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 4} />
            ))}
          </div>
        ) : (
          <div className="border py-20 text-center" style={{ borderColor: "var(--line)" }}>
            <p className="font-[family-name:var(--font-display)] text-2xl">This collection is being made.</p>
            <p className="mx-auto mt-2 max-w-[38ch] text-sm text-[var(--muted)]">
              Pieces are added as they leave the bench. Browse the full catalogue in the meantime.
            </p>
            <Link href="/shop" className="btn btn-solid btn-sm mt-6">
              Shop all jewellery
            </Link>
          </div>
        )}
      </div>

      <nav className="shell border-t py-10" style={{ borderColor: "var(--line)" }} aria-label="Other collections">
        <p className="eyebrow mb-5">Continue exploring</p>
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          {store.collections
            .filter((item) => item.slug !== collection.slug)
            .map((item) => (
              <Link key={item.id} href={`/collections/${item.slug}`} className="link-line text-[0.68rem] text-[var(--ink-soft)] hover:text-[var(--accent)]">
                {item.name}
              </Link>
            ))}
        </div>
      </nav>
    </>
  );
}
