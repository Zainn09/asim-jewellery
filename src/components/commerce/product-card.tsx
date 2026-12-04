"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, Heart, ShoppingBag } from "lucide-react";
import type { HydratedProduct } from "@/lib/db";
import { cn, discountPercent } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/provider";
import { useCart, useUI, useWishlist } from "@/components/providers";

export function ProductCard({
  product,
  priority = false,
}: {
  product: HydratedProduct;
  priority?: boolean;
}) {
  const [hover, setHover] = useState(false);
  const { toggle, has, ready } = useWishlist();
  const { addLine } = useCart();
  const { price: money, t, locale } = useI18n();
  const { setCartOpen, toast } = useUI();

  const saved = ready && has(product.id);
  const primary = product.images[0];
  const secondary = product.images[1] ?? product.images[0];
  const reduction = discountPercent(product.price, product.comparePrice);
  const inStock = product.stock > 0;
  const firstVariant = product.variants[0];

  const quickAdd = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    addLine({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: primary?.url ?? "",
      price: product.price,
      variantId: firstVariant?.id,
      variantName: firstVariant?.name,
      quantity: 1,
      maxQuantity: Math.max(1, firstVariant ? Math.min(firstVariant.stock || product.stock, product.stock) : product.stock),
    });
    toast(`${product.name} added to your bag`, "success");
    setCartOpen(true);
  };

  const wish = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const added = toggle(product.id);
    toast(added ? `${product.name} saved to wishlist` : `${product.name} removed from wishlist`);
  };

  return (
    <article
      className="group relative flex flex-col"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="relative overflow-hidden" style={{ background: "var(--surface)" }}>
        <Link href={`/products/${product.slug}`} className="block" aria-label={product.name}>
          <div className="relative aspect-[4/5]">
            <img
              src={primary?.url ?? "/media/product-ring.jpg"}
              alt={primary?.alt ?? product.name}
              width={840}
              height={1050}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              className={cn(
                "absolute inset-0 size-full object-cover transition-[opacity,transform] duration-[900ms]",
                hover && secondary !== primary ? "opacity-0" : "opacity-100",
              )}
            />
            {secondary !== primary && (
              <img
                src={secondary.url}
                alt=""
                aria-hidden
                width={840}
                height={1050}
                loading="lazy"
                className={cn(
                  "absolute inset-0 size-full scale-105 object-cover transition-[opacity,transform] duration-[900ms]",
                  hover ? "opacity-100" : "opacity-0",
                )}
              />
            )}
          </div>
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {reduction ? <span className="badge badge-gold">−{reduction}%</span> : null}
          {product.badge && !reduction ? <span className="badge">{product.badge}</span> : null}
          {!inStock && (
            <span className="badge">{locale === "ar" ? "حسب الطلب" : "Made to order"}</span>
          )}
        </div>

        <button
          type="button"
          onClick={wish}
          aria-pressed={saved}
          aria-label={
            saved
              ? `${t("cart.remove")} ${product.name}`
              : `${t("product.wishlist")} ${product.name}`
          }
          className="absolute right-2.5 top-2.5 grid size-9 place-items-center rounded-full transition-colors"
          style={{
            background: saved ? "var(--accent)" : "color-mix(in srgb, var(--card) 82%, transparent)",
            color: saved ? "var(--accent-ink)" : "var(--ink)",
            backdropFilter: "blur(6px)",
          }}
        >
          <Heart className="size-[15px]" strokeWidth={1.5} fill={saved ? "currentColor" : "none"} />
        </button>

        <div
          className={cn(
            "absolute inset-x-2.5 bottom-2.5 flex gap-1.5 transition-all duration-400",
            "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100",
            "max-lg:translate-y-0 max-lg:opacity-100",
          )}
          style={{ transitionTimingFunction: "cubic-bezier(0.22,1,0.36,1)" }}
        >
          <button
            type="button"
            onClick={quickAdd}
            disabled={!inStock}
            className="btn btn-solid btn-sm flex-1 py-2 text-[0.6rem] disabled:opacity-60"
          >
            {/*
              The glyph has to agree with the label. A bare "+" next to "Add to
              bag" read as "increase quantity" rather than "put this in the
              bag", and it also disagreed with the product page, which uses a
              shopping bag. In-stock cards now show the bag; sold-out cards
              fall back to the eye that matches their "Quick view" label.
            */}
            {inStock ? (
              <ShoppingBag className="size-3" strokeWidth={1.7} aria-hidden />
            ) : (
              <Eye className="size-3" strokeWidth={1.7} aria-hidden />
            )}
            {inStock ? t("product.addToBag") : t("product.quickView")}
          </button>
          <Link
            href={`/products/${product.slug}`}
            className="btn btn-sm grid size-9 shrink-0 place-items-center border p-0"
            style={{ background: "var(--card)", borderColor: "var(--line-strong)" }}
            aria-label={`${t("product.quickView")} — ${product.name}`}
          >
            <Eye className="size-3.5" strokeWidth={1.5} />
          </Link>
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <Link href={`/products/${product.slug}`} className="group/title">
          <h3 className="text-[0.86rem] font-medium leading-snug transition-colors group-hover/title:text-[var(--accent)]">
            {product.name}
          </h3>
        </Link>
        <p className="mt-0.5 truncate text-[0.72rem] text-[var(--muted)]">
          {product.category?.name}
          {product.material ? ` · ${product.material}` : ""}
        </p>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-[0.84rem] font-semibold">{money(product.price)}</span>
          {product.comparePrice && product.comparePrice > product.price && (
            <span className="text-[0.72rem] text-[var(--muted)] line-through">
              {money(product.comparePrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="skeleton aspect-[4/5] w-full" />
      <div className="skeleton mt-3 h-3.5 w-3/4" />
      <div className="skeleton mt-2 h-2.5 w-1/3" />
      <div className="skeleton mt-2 h-3 w-1/4" />
    </div>
  );
}
