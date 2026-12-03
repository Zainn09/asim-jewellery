"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Heart, Loader2, Minus, Plus, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import type { HydratedProduct } from "@/lib/db";
import { useCart, useUI, useWishlist } from "@/components/providers";
import { cn, discountPercent } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/provider";

const ACCORDIONS = [
  {
    key: "details",
    title: "Product details",
    body: (product: HydratedProduct) => (
      <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
        {[
          ["Material", product.material],
          ["Gemstone", product.gemstone],
          ["Colour", product.colour],
          ["Dimensions", product.dimensions],
          ["Weight", product.weight],
          ["Reference", product.sku],
        ]
          .filter(([, value]) => Boolean(value))
          .map(([label, value]) => (
            <div key={label as string}>
              <dt className="text-[0.6rem] uppercase tracking-[0.16em] text-[var(--muted)]">{label}</dt>
              <dd className="mt-0.5 text-[0.82rem]">{value}</dd>
            </div>
          ))}
      </dl>
    ),
  },
  {
    key: "craft",
    title: "Materials & craftsmanship",
    body: (product: HydratedProduct) => (
      <div className="space-y-3 text-[0.84rem] leading-relaxed text-[var(--ink-soft)]">
        <p>
          {product.story ??
            "Made at the studio bench in small runs, then finished by hand. Small variations in surface and proportion are part of the process."}
        </p>
        <p className="text-[var(--muted)]">
          We describe materials and stones as they are. Where a stone is natural it will vary from the photograph — if
          you would like to see the exact piece before it ships, ask the studio.
        </p>
      </div>
    ),
  },
  {
    key: "shipping",
    title: "Shipping & delivery",
    body: () => (
      <div className="space-y-3 text-[0.84rem] leading-relaxed text-[var(--ink-soft)]">
        <p>
          In-stock pieces dispatch within 2 working days; delivery within Oman usually takes a further 1–3 working
          days. Made-to-order and engraved pieces need 7–10 working days at the bench first.
        </p>
        <p>
          Delivery is complimentary above 20.000 OMR, otherwise 0.500 OMR anywhere in Oman. Gulf and international
          delivery is arranged by writing to the studio so we can confirm courier and duties first.
        </p>
        <Link href="/pages/shipping-and-returns" className="link-line text-[var(--accent)]">
          Full delivery details
        </Link>
      </div>
    ),
  },
  {
    key: "returns",
    title: "Returns & exchanges",
    body: () => (
      <div className="space-y-3 text-[0.84rem] leading-relaxed text-[var(--ink-soft)]">
        <p>
          Unworn pieces in their original packaging may be returned within 14 days of delivery for a credit or
          exchange. Engraved, personalised and made-to-order pieces are final sale unless faulty.
        </p>
        <Link href="/pages/shipping-and-returns" className="link-line text-[var(--accent)]">
          Returns policy
        </Link>
      </div>
    ),
  },
  {
    key: "care",
    title: "Jewellery care",
    body: (product: HydratedProduct) => (
      <div className="space-y-3 text-[0.84rem] leading-relaxed text-[var(--ink-soft)]">
        <p>
          {product.care ??
            "Keep the piece dry and stored in the pouch supplied, away from perfume and direct light. A soft dry cloth is enough for everyday cleaning."}
        </p>
        <Link href="/pages/materials-and-care" className="link-line text-[var(--accent)]">
          Care guide
        </Link>
      </div>
    ),
  },
];

export function ProductPurchase({ product }: { product: HydratedProduct }) {
  const { addLine } = useCart();
  const { price: money, t } = useI18n();
  const { setCartOpen, toast } = useUI();
  const { toggle, has, ready } = useWishlist();

  const groups = useMemo(() => {
    const map = new Map<string, typeof product.variants>();
    for (const variant of product.variants) {
      map.set(variant.group, [...(map.get(variant.group) ?? []), variant]);
    }
    return [...map.entries()];
  }, [product.variants]);

  const [selection, setSelection] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const [group, variants] of groups) {
      if (variants[0]) initial[group] = variants[0].id;
    }
    return initial;
  });

  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const chosenVariants = Object.values(selection)
    .map((id) => product.variants.find((variant) => variant.id === id))
    .filter(Boolean);

  const variantLabel = chosenVariants.map((variant) => variant!.name).join(" · ") || undefined;
  const priceDelta = chosenVariants.reduce((sum, variant) => sum + (variant!.price ?? 0), 0);
  const unitPrice = product.price + priceDelta;
  const inStock = product.stock > 0;
  const saved = ready && has(product.id);
  const reduction = discountPercent(product.price, product.comparePrice);

  const buildLine = () => ({
    productId: product.id,
    slug: product.slug,
    name: product.name,
    image: product.images[0]?.url ?? "",
    price: unitPrice,
    variantId: chosenVariants.map((variant) => variant!.id).join("+") || undefined,
    variantName: variantLabel,
    quantity,
    maxQuantity: Math.max(1, product.stock),
  });

  const onAdd = async (goToCheckout = false) => {
    setAdding(true);
    addLine(buildLine());
    await new Promise((resolve) => setTimeout(resolve, 260));
    setAdding(false);
    if (goToCheckout) {
      window.location.href = "/checkout";
      return;
    }
    toast(`${product.name} added to your bag`, "success");
    setCartOpen(true);
  };

  return (
    <div>
      <p className="eyebrow mb-2 text-[var(--accent)]">
        {product.collection?.name ?? product.category?.name}
      </p>
      <h1 className="display-lg">{product.name}</h1>
      {product.subtitle && (
        <p className="mt-2 font-[family-name:var(--font-display)] text-[1.1rem] italic text-[var(--muted)]">
          {product.subtitle}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-baseline gap-3">
        <p className="text-[1.15rem] font-semibold">{money(unitPrice)}</p>
        {product.comparePrice && product.comparePrice > product.price && (
          <>
            <span className="text-[0.9rem] text-[var(--muted)] line-through">{money(product.comparePrice)}</span>
            <span className="badge badge-gold">Save {reduction}%</span>
          </>
        )}
      </div>
      <p className="mt-1 text-[0.66rem] text-[var(--muted)]">Tax included. Shipping calculated at checkout.</p>

      <p className="mt-5 max-w-[54ch] text-[0.9rem] leading-relaxed text-[var(--ink-soft)]">{product.description}</p>

      {groups.length > 0 && (
        <div className="mt-7 space-y-5">
          {groups.map(([group, variants]) => (
            <fieldset key={group}>
              <legend className="mb-2 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                {group}
              </legend>
              <div className="flex flex-wrap gap-2">
                {variants.map((variant) => {
                  const active = selection[group] === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelection((current) => ({ ...current, [group]: variant.id }))}
                      aria-pressed={active}
                      className={cn(
                        "min-w-[3.2rem] border px-3 py-2 text-[0.76rem] transition-colors",
                        active
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]"
                          : "border-[var(--line-strong)] text-[var(--ink-soft)] hover:border-[var(--accent)]",
                      )}
                    >
                      {variant.name}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>
      )}

      <div className="mt-7 flex items-center gap-3">
        <div className="flex items-center border" style={{ borderColor: "var(--line-strong)" }}>
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            className="grid size-11 place-items-center"
            aria-label="Decrease quantity"
          >
            <Minus className="size-3.5" strokeWidth={1.6} />
          </button>
          <span className="min-w-8 text-center text-[0.86rem]" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.min(value + 1, Math.max(1, product.stock || 5)))}
            className="grid size-11 place-items-center disabled:opacity-40"
            disabled={inStock && quantity >= product.stock}
            aria-label="Increase quantity"
          >
            <Plus className="size-3.5" strokeWidth={1.6} />
          </button>
        </div>
        <p className="text-[0.72rem] text-[var(--muted)]">
          {inStock ? `${product.stock} ready to ship` : "Made to order · 7–10 days"}
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <button type="button" onClick={() => onAdd(false)} className="btn btn-solid flex-1" disabled={adding}>
          {/* The glyph and the label share one baseline because .btn centres its
              children; a bare spinner beside changing text made the button
              width jump every time it was pressed. */}
          {adding ? (
            <Loader2 className="size-3.5 shrink-0 animate-spin" aria-hidden />
          ) : (
            <ShoppingBag className="size-3.5 shrink-0" strokeWidth={1.6} aria-hidden />
          )}
          <span>{adding ? t("product.adding") : t("product.addToBag")}</span>
        </button>
        <button type="button" onClick={() => onAdd(true)} className="btn btn-ghost flex-1">
          <span>{t("product.buyNow")}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            const added = toggle(product.id);
            toast(added ? "Saved to wishlist" : "Removed from wishlist");
          }}
          aria-pressed={saved}
          className="btn grid size-12 shrink-0 place-items-center p-0"
          style={{ borderColor: saved ? "var(--accent)" : "var(--line-strong)", color: saved ? "var(--accent)" : "inherit" }}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
        >
          <Heart className="size-4" strokeWidth={1.5} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>

      <ul className="mt-5 grid gap-2 text-[0.74rem] text-[var(--muted)] sm:grid-cols-2">
        <li className="flex items-center gap-2">
          <Truck className="size-3.5 text-[var(--accent)]" strokeWidth={1.4} />
          Dispatch in 2 working days
        </li>
        <li className="flex items-center gap-2">
          <ShieldCheck className="size-3.5 text-[var(--accent)]" strokeWidth={1.4} />
          Secure checkout · studio support
        </li>
        <li className="flex items-center gap-2 sm:col-span-2">
          <Check className="size-3.5 text-[var(--accent)]" strokeWidth={1.6} />
          Complimentary delivery above 20.000 OMR
        </li>
      </ul>

      <div className="mt-8 border-t" style={{ borderColor: "var(--line)" }}>
        {ACCORDIONS.map((item) => (
          <Accordion key={item.key} title={item.title}>
            {item.body(product)}
          </Accordion>
        ))}
      </div>
    </div>
  );
}

function Accordion({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b" style={{ borderColor: "var(--line)" }}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-4 text-left"
      >
        <span className="text-[0.72rem] font-semibold uppercase tracking-[0.14em]">{title}</span>
        <span className={cn("text-lg leading-none text-[var(--muted)] transition-transform duration-300", open && "rotate-45")}>
          +
        </span>
      </button>
      <div className={cn("grid transition-[grid-template-rows] duration-300", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden">
          <div className="pb-5">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** Mobile-only sticky purchase bar that appears past the buy box. */
export function StickyBuyBar({ product }: { product: HydratedProduct }) {
  const { addLine } = useCart();
  const { setCartOpen, toast } = useUI();
  const { price: money, t } = useI18n();

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t px-4 py-3 lg:hidden"
      style={{ background: "color-mix(in srgb, var(--bg) 94%, transparent)", borderColor: "var(--line)", backdropFilter: "blur(10px)" }}
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-[0.78rem] font-medium">{product.name}</p>
        <p className="text-[0.72rem] text-[var(--muted)]">{money(product.price)}</p>
      </div>
      <button
        type="button"
        className="btn btn-solid btn-sm"
        onClick={() => {
          addLine({
            productId: product.id,
            slug: product.slug,
            name: product.name,
            image: product.images[0]?.url ?? "",
            price: product.price,
            quantity: 1,
            maxQuantity: Math.max(1, product.stock),
          });
          toast(t("product.added"), "success");
          setCartOpen(true);
        }}
      >
        <ShoppingBag className="size-3.5 shrink-0" strokeWidth={1.6} aria-hidden />
        <span>{t("product.addToBag")}</span>
      </button>
    </div>
  );
}
