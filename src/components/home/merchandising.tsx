"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { HydratedProduct } from "@/lib/db";
import { ProductCard } from "@/components/commerce/product-card";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/provider";

type TabKey = "best" | "new" | "loved" | "featured";

const TAB_LABELS: Record<TabKey, { en: string; ar: string }> = {
  best: { en: "Best Sellers", ar: "الأكثر طلباً" },
  new: { en: "New Arrivals", ar: "وصل حديثاً" },
  loved: { en: "Most Loved", ar: "الأكثر تفضيلاً" },
  featured: { en: "Featured Pieces", ar: "قطع مختارة" },
};

/**
 * Editorial merchandising rail. Tabs only appear when the catalogue can
 * actually fill them — no empty shells.
 */
export function Merchandising({ products }: { products: HydratedProduct[] }) {
  const { locale, t } = useI18n();
  const groups = useMemo(() => {
    const by = (predicate: (p: HydratedProduct) => boolean) => products.filter(predicate);
    return {
      best: by((p) => p.bestSeller),
      new: by((p) => p.isNew),
      loved: by((p) => p.salesCount > 50),
      featured: by((p) => p.featured),
    } satisfies Record<TabKey, HydratedProduct[]>;
  }, [products]);

  const available = (Object.keys(TAB_LABELS) as TabKey[]).filter((key) => groups[key].length >= 3);
  const [tab, setTab] = useState<TabKey>(available[0] ?? "featured");
  const items = groups[tab] ?? [];

  if (available.length === 0) return null;

  return (
    <section className="py-20 sm:py-28" style={{ background: "var(--bg-deep)" }}>
      <div className="shell">
        <div className="mb-10 flex flex-col gap-6 lg:mb-14 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow mb-4 text-[var(--accent)]">
              {locale === "ar" ? "اختيار مدروس" : "Considered selection"}
            </p>
            <h2 className="display-xl max-w-[18ch]">{t("section.bestsellers")}</h2>
          </div>
          <Link href="/shop" className="link-line self-start text-[var(--ink-soft)] hover:text-[var(--accent)] lg:self-auto">
            {t("section.viewAll")}
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>

        <div role="tablist" aria-label="Merchandising" className="mb-8 flex gap-1 overflow-x-auto border-b no-scrollbar" style={{ borderColor: "var(--line)" }}>
          {available.map((key) => (
            <button
              key={key}
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={cn(
                "relative shrink-0 px-4 py-3 text-[0.68rem] font-semibold uppercase tracking-[0.16em] transition-colors",
                tab === key ? "text-[var(--ink)]" : "text-[var(--muted)] hover:text-[var(--ink)]",
              )}
            >
              {TAB_LABELS[key][locale]}
              <span
                className={cn(
                  "absolute inset-x-3 -bottom-px h-px bg-[var(--accent)] transition-transform duration-300",
                  tab === key ? "scale-x-100" : "scale-x-0",
                )}
              />
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
          {items.slice(0, 8).map((product) => (
            <ProductCard key={`${tab}-${product.id}`} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
