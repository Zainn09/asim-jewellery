import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Gift, PenLine, Package } from "lucide-react";
import { hydrateProduct, listProducts, loadStore } from "@/lib/db";
import { ProductCard } from "@/components/commerce/product-card";
import { Breadcrumbs, breadcrumbSchema } from "@/components/site/breadcrumbs";
import { Reveal } from "@/components/brand/reveal";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Gifting",
  description:
    "Pieces chosen to mark a birthday, an anniversary, a wedding or a first meeting — boxed, wrapped and sent with a handwritten note.",
  alternates: { canonical: "/gifting" },
};

const STEPS = [
  { icon: Gift, title: "Choose the piece", copy: "Every piece is boxed in studio packaging with a cotton pouch and care card." },
  { icon: PenLine, title: "Add a note", copy: "Leave a gift message at checkout and it is written by hand before dispatch." },
  { icon: Package, title: "Sent direct", copy: "We can send straight to the recipient with no prices included in the parcel." },
];

export default async function GiftingPage() {
  const store = await loadStore();
  const giftIdeas = listProducts(store, {
    occasion: ["gift", "anniversary", "birthday", "valentines", "wedding"],
    perPage: 8,
    sort: "featured",
  }).items.map((product) => hydrateProduct(store, product));

  const crumbs = [{ label: "Home", href: "/" }, { label: "Gifting" }];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(crumbs, absoluteUrl("/"))) }}
      />

      <header className="relative overflow-hidden">
        <div className="relative flex min-h-[420px] items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/editorial-gifting.webp"
            alt="Ivory gift boxes tied with gold cord beside a dried rose"
            className="absolute inset-0 size-full object-cover"
            fetchPriority="high"
            width={1400}
            height={933}
          />
          <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(14,12,10,0.86), rgba(14,12,10,0.42) 55%, rgba(14,12,10,0.12))" }} />
          <div className="shell relative w-full py-16 text-[#f5f0e6]">
            <Breadcrumbs items={crumbs} light />
            <p className="eyebrow mb-3 mt-5 text-[#d6b779]">The Art of Giving</p>
            <h1 className="display-xl max-w-[16ch]">
              Pieces that make
              <span className="italic-accent block text-[#d6b779]">every moment unforgettable.</span>
            </h1>
            <p className="mt-4 max-w-[44ch] text-[0.92rem] leading-relaxed text-[#f5f0e6]/85">
              For a birthday, an anniversary, a wedding, or a first meeting — chosen carefully, boxed by hand, and sent
              with a note written by the studio.
            </p>
          </div>
        </div>
      </header>

      <section className="shell py-14" aria-labelledby="how-gifting-works">
        <Reveal>
          <h2 id="how-gifting-works" className="display-md mb-8">
            How gifting works
          </h2>
        </Reveal>
        <div className="grid gap-px sm:grid-cols-3" style={{ background: "var(--line)" }}>
          {STEPS.map((step, index) => (
            <div key={step.title} className="p-6" style={{ background: "var(--bg)" }}>
              <div className="flex items-center justify-between">
                <step.icon className="size-5 text-[var(--accent)]" strokeWidth={1.1} />
                <span className="font-[family-name:var(--font-display)] text-2xl text-[var(--line-strong)]">0{index + 1}</span>
              </div>
              <h3 className="mt-5 text-[0.8rem] font-semibold uppercase tracking-[0.12em]">{step.title}</h3>
              <p className="mt-2 text-[0.82rem] leading-relaxed text-[var(--muted)]">{step.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shell pb-20" aria-labelledby="gift-ideas">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-3 text-[var(--accent)]">Considered selection</p>
            <h2 id="gift-ideas" className="display-md">
              Gift ideas from the studio
            </h2>
          </div>
          <Link href="/shop?occasion=gift" className="link-line text-[var(--ink-soft)] hover:text-[var(--accent)]">
            All gift pieces
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 lg:grid-cols-4">
          {giftIdeas.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </>
  );
}
