import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  featuredCollections,
  getCampaign,
  hydrateProduct,
  publishedArticles,
  publishedProducts,
  loadStore,
} from "@/lib/db";
import { Hero } from "@/components/home/hero";
import { CollectionGrid } from "@/components/home/collection-grid";
import { Merchandising } from "@/components/home/merchandising";
import { BrandStory, ServiceStrip } from "@/components/home/brand-story";
import { AtelierSection } from "@/components/home/atelier-section";
import { MeaningDiscovery } from "@/components/home/meaning-discovery";
import { JournalPreview } from "@/components/home/journal-preview";
import { NewsletterForm } from "@/components/site/newsletter-form";
import { Reveal } from "@/components/brand/reveal";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Asim Jewellery Studio — Handcrafted Silver Jewellery",
  description:
    "An expression of elegance. A piece of your story. Handcrafted silver jewellery from a Lahore studio — rings, necklaces, earrings and bridal pieces made in small runs.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const store = await loadStore();
  const products = publishedProducts(store).map((product) => hydrateProduct(store, product));
  const collections = featuredCollections(store);
  const counts = Object.fromEntries(
    collections.map((collection) => [
      collection.id,
      products.filter((product) => product.collectionId === collection.id).length,
    ]),
  );
  const articles = publishedArticles(store);
  const hero = getCampaign(store, "hero");
  const atelier = getCampaign(store, "atelier");
  const gifting = getCampaign(store, "gifting");

  const organization = {
    "@context": "https://schema.org",
    "@type": "JewelryStore",
    name: "Asim Jewellery Studio",
    url: absoluteUrl("/"),
    logo: absoluteUrl("/brand/monogram.png"),
    image: absoluteUrl("/brand/og-default.jpg"),
    description:
      "A Lahore jewellery studio working in silver, gold vermeil and hand-set stones, made in small runs and finished by hand.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Lahore",
      addressRegion: "Punjab",
      addressCountry: "PK",
    },
    sameAs: ["https://www.instagram.com/asimsilverjewellery"],
    priceRange: "Rs 5,000 – Rs 45,000",
    currenciesAccepted: "PKR",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
      />

      <Hero campaign={hero} />

      <div
        className="overflow-hidden border-y py-3"
        style={{ borderColor: "var(--line)", background: "var(--bg)" }}
        aria-hidden
      >
        <div className="flex w-max animate-[marquee_38s_linear_infinite] items-center gap-10 whitespace-nowrap text-[0.6rem] uppercase tracking-[0.28em] text-[var(--muted)]">
          {Array.from({ length: 2 }).flatMap((_, repeat) =>
            [
              "Handcrafted in Lahore",
              "Sterling silver & gold vermeil",
              "Small-run collections",
              "Made to be kept",
              "Complimentary shipping above Rs 15,000",
              "Serviced for life",
            ].map((item) => (
              <span key={`${repeat}-${item}`} className="flex items-center gap-10">
                {item}
                <span className="size-1 rotate-45 bg-[var(--accent)]" />
              </span>
            )),
          )}
        </div>
      </div>

      <CollectionGrid collections={collections} counts={counts} />
      <Merchandising products={products} />
      <AtelierSection campaign={atelier} />
      <BrandStory />

      {gifting && (
        <section className="relative overflow-hidden" aria-labelledby="gifting-heading">
          <div className="relative min-h-[440px] w-full sm:min-h-[520px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={gifting.image ?? "/media/editorial-gifting.webp"}
              alt="Ivory gift boxes tied with gold cord beside a dried rose on a limewashed table"
              className="absolute inset-0 size-full object-cover"
              loading="lazy"
              width={1400}
              height={933}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, rgba(14,12,10,0.86) 0%, rgba(14,12,10,0.48) 46%, rgba(14,12,10,0.1) 100%)",
              }}
            />
            <div className="shell relative flex min-h-[440px] items-center py-16 sm:min-h-[520px]">
              <Reveal className="max-w-[32rem] text-[#f5f0e6]">
                <p className="eyebrow mb-4 text-[#d6b779]">{gifting.eyebrow}</p>
                <h2 id="gifting-heading" className="display-xl">
                  The art of
                  <span className="italic-accent block text-[#d6b779]">giving.</span>
                </h2>
                <p className="mt-4 max-w-[38ch] text-[0.92rem] leading-relaxed text-[#f5f0e6]/85">
                  {gifting.copy}
                </p>
                <Link href={gifting.ctaHref ?? "/gifting"} className="btn btn-ivory mt-8 group">
                  {gifting.ctaLabel ?? "Explore gifting"}
                  <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </Reveal>
            </div>
          </div>
        </section>
      )}

      <MeaningDiscovery products={products} />
      <ServiceStrip />
      <JournalPreview articles={articles} />

      <section
        className="border-t py-16 sm:py-20"
        style={{ borderColor: "var(--line)", background: "var(--bg-deep)" }}
      >
        <div className="shell-tight grid items-center gap-8 lg:grid-cols-[1fr_0.95fr]">
          <Reveal>
            <p className="eyebrow mb-4 text-[var(--accent)]">Exclusive access</p>
            <h2 className="display-lg max-w-[22ch]">A little something beautiful, delivered to you.</h2>
            <p className="lede mt-4">
              Be the first to discover new collections, thoughtful stories and selected studio updates. No noise, and
              never more than once a month.
            </p>
          </Reveal>
          <Reveal delay={120}>
            <NewsletterForm source="homepage" variant="section" />
          </Reveal>
        </div>
      </section>
    </>
  );
}
