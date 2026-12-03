import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import {
  findProduct,
  hydrateProduct,
  loadStore,
  productReviews,
  publishedProducts,
  relatedProducts,
} from "@/lib/db";
import { ProductGallery } from "@/components/commerce/product-gallery";
import { ProductPurchase, StickyBuyBar } from "@/components/commerce/product-purchase";
import { ProductCard } from "@/components/commerce/product-card";
import { Breadcrumbs, breadcrumbSchema } from "@/components/site/breadcrumbs";
import { Reveal } from "@/components/brand/reveal";
import { absoluteUrl, formatDate } from "@/lib/utils";
import { getI18n } from "@/lib/i18n/server";

export async function generateStaticParams() {
  const store = await loadStore();
  return publishedProducts(store).map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const store = await loadStore();
  const product = findProduct(store, slug);
  // Throwing here (not just in the page) keeps the HTTP status at 404.
  if (!product) notFound();

  const description = product.description.slice(0, 155);
  return {
    title: `${product.name} — ${product.material ?? "handmade jewellery"}`,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.name,
      description,
      type: "website",
      url: absoluteUrl(`/products/${product.slug}`),
      images: product.images[0] ? [{ url: product.images[0].url, alt: product.images[0].alt }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { price: money, t, locale } = await getI18n();
  const { slug } = await params;
  const store = await loadStore();
  const raw = findProduct(store, slug);
  if (!raw) notFound();

  const product = hydrateProduct(store, raw);
  const reviews = productReviews(store, product.id);
  const related = relatedProducts(store, raw, 4).map((item) => hydrateProduct(store, item));
  const averageRating = reviews.length
    ? Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10
    : null;

  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    ...(product.category ? [{ label: product.category.name, href: `/shop?category=${product.category.slug}` }] : []),
    { label: product.name },
  ];

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku ?? product.id,
    image: product.images.map((image) => absoluteUrl(image.url)),
    brand: { "@type": "Brand", name: "Asim Jewellery Studio" },
    material: product.material,
    ...(product.gemstone ? { additionalProperty: { "@type": "PropertyValue", name: "Gemstone", value: product.gemstone } } : {}),
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/products/${product.slug}`),
      // Schema.org wants a decimal in major units, not the baisa integer the
      // catalogue stores — otherwise 13.500 OMR is read as 13,500 rials.
      priceCurrency: "OMR",
      price: (product.price / 1000).toFixed(3),
      availability:
        product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
      itemCondition: "https://schema.org/NewCondition",
    },
    ...(reviews.length
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: averageRating,
            reviewCount: reviews.length,
          },
          review: reviews.slice(0, 5).map((review) => ({
            "@type": "Review",
            author: { "@type": "Person", name: review.author },
            reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5 },
            reviewBody: review.body,
            datePublished: review.createdAt,
          })),
        }
      : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(crumbs, absoluteUrl("/"))) }}
      />

      <div className="shell pt-6">
        <Breadcrumbs items={crumbs} />
      </div>

      <div className="shell grid gap-10 pb-16 pt-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-24 lg:pt-10">
        <ProductGallery images={product.images} name={product.name} />
        <ProductPurchase product={product} />
      </div>

      {reviews.length > 0 && (
        <section className="border-y py-14" style={{ borderColor: "var(--line)", background: "var(--bg-deep)" }} aria-labelledby="reviews-heading">
          <div className="shell">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow mb-3 text-[var(--accent)]">Client notes</p>
                <h2 id="reviews-heading" className="display-md">
                  What people say about this piece
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <Stars value={averageRating ?? 0} />
                <span className="text-[0.8rem] text-[var(--muted)]">
                  {averageRating} · {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
                </span>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review) => (
                <article key={review.id} className="p-5" style={{ background: "var(--bg)", border: "1px solid var(--line)" }}>
                  <Stars value={review.rating} />
                  {review.title && <h3 className="mt-3 text-[0.86rem] font-semibold">{review.title}</h3>}
                  <p className="mt-2 text-[0.82rem] leading-relaxed text-[var(--ink-soft)]">{review.body}</p>
                  <p className="mt-4 text-[0.64rem] uppercase tracking-[0.14em] text-[var(--muted)]">
                    {review.author} · {formatDate(review.createdAt)}
                    {review.verified && <span className="ml-2 text-[var(--accent)]">Verified purchase</span>}
                  </p>
                </article>
              ))}
            </div>
            <p className="mt-6 text-[0.66rem] text-[var(--muted)]">
              Reviews are published by the studio after a purchase. Nothing on this page is generated.
            </p>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="shell py-16 sm:py-20" aria-labelledby="related-heading">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-3 text-[var(--accent)]">From the same hand</p>
              <h2 id="related-heading" className="display-md">
                You may also like
              </h2>
            </div>
            <Link href="/shop" className="link-line text-[var(--ink-soft)] hover:text-[var(--accent)]">
              Shop all
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
            {related.map((item, index) => (
              <Reveal key={item.id} delay={index * 70}>
                <ProductCard product={item} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <div className="h-16 lg:hidden" />
      <StickyBuyBar product={product} />

      <div className="sr-only">
        Price from {money(product.price)} — {product.name}
      </div>
    </>
  );
}

function Stars({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className="size-3.5"
          strokeWidth={1.3}
          style={{ color: "var(--accent)" }}
          fill={star <= Math.round(value) ? "var(--accent)" : "transparent"}
          aria-hidden
        />
      ))}
    </span>
  );
}
