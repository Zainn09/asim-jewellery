"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useCart, useUI } from "@/components/providers";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/provider";

export function CartDrawer() {
  const { cartOpen, setCartOpen } = useUI();
  const { price: money, t, locale } = useI18n();
  const { lines, totals, updateQuantity, removeLine } = useCart();

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setCartOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [cartOpen, setCartOpen]);

  const progress = Math.min(100, (totals.subtotal / Math.max(1, totals.subtotal + totals.freeShippingRemaining)) * 100);

  return (
    <div
      className={cn("fixed inset-0 z-[95]", cartOpen ? "pointer-events-auto" : "pointer-events-none")}
      aria-hidden={!cartOpen}
    >
      <div
        className={cn("absolute inset-0 bg-black/55 transition-opacity duration-400", cartOpen ? "opacity-100" : "opacity-0")}
        onClick={() => setCartOpen(false)}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        className={cn(
          "absolute inset-y-0 right-0 flex w-[min(94vw,440px)] flex-col transition-transform duration-500",
          cartOpen ? "translate-x-0" : "translate-x-full",
        )}
        style={{ background: "var(--bg)", transitionTimingFunction: "cubic-bezier(0.22,1,0.36,1)" }}
      >
        <header className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "var(--line)" }}>
          <div className="flex items-baseline gap-2">
            <h2 className="font-[family-name:var(--font-display)] text-2xl">{t("cart.title")}</h2>
            <span className="text-[0.66rem] uppercase tracking-[0.18em] text-[var(--muted)]">
              {totals.count} {locale === "ar" ? "قطعة" : totals.count === 1 ? "piece" : "pieces"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="grid size-10 place-items-center"
            aria-label="Close bag"
          >
            <X className="size-5" strokeWidth={1.3} />
          </button>
        </header>

        {lines.length > 0 && (
          <div className="border-b px-5 py-3" style={{ borderColor: "var(--line)" }}>
            {totals.qualifiesForFreeShipping ? (
              <p className="text-[0.7rem] text-[var(--accent)]">
                {t("cart.freeShippingEarned")}
              </p>
            ) : (
              <p className="text-[0.7rem] text-[var(--muted)]">
                {t("cart.freeShippingLeft", { amount: money(totals.freeShippingRemaining) })}
              </p>
            )}
            <div className="mt-2 h-[2px] w-full" style={{ background: "var(--line)" }}>
              <div
                className="h-full transition-[width] duration-700"
                style={{ width: `${progress}%`, background: "var(--accent)" }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto overscroll-contain">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-8 text-center">
              <ShoppingBag className="mb-5 size-8 text-[var(--muted)]" strokeWidth={1} />
              <p className="font-[family-name:var(--font-display)] text-2xl">{t("cart.empty")}</p>
              <p className="mt-2 max-w-[28ch] text-sm leading-relaxed text-[var(--muted)]">
                {t("cart.emptyHint")}
              </p>
              <Link href="/shop" onClick={() => setCartOpen(false)} className="btn btn-solid mt-6">
                {t("cart.continue")}
              </Link>
            </div>
          ) : (
            <ul className="divide-y" style={{ borderColor: "var(--line)" }}>
              {lines.map((line) => (
                <li key={line.key} className="flex gap-4 px-5 py-4">
                  <Link href={`/products/${line.slug}`} onClick={() => setCartOpen(false)} className="shrink-0">
                    <img
                      src={line.image}
                      alt={line.name}
                      width={88}
                      height={110}
                      className="h-[110px] w-[88px] object-cover"
                      style={{ background: "var(--surface)" }}
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${line.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="text-[0.85rem] font-medium leading-snug hover:text-[var(--accent)]"
                      >
                        {line.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeLine(line.key)}
                        className="text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
                        aria-label={`Remove ${line.name}`}
                      >
                        <X className="size-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                    {line.variantName && (
                      <p className="mt-0.5 text-[0.7rem] text-[var(--muted)]">{line.variantName}</p>
                    )}
                    <div className="mt-auto flex items-end justify-between pt-3">
                      <div className="flex items-center border" style={{ borderColor: "var(--line-strong)" }}>
                        <button
                          type="button"
                          onClick={() => updateQuantity(line.key, line.quantity - 1)}
                          className="grid size-8 place-items-center"
                          aria-label={`Reduce quantity of ${line.name}`}
                        >
                          <Minus className="size-3" strokeWidth={1.6} />
                        </button>
                        <span className="min-w-7 text-center text-[0.78rem]" aria-live="polite">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(line.key, line.quantity + 1)}
                          className="grid size-8 place-items-center disabled:opacity-40"
                          disabled={line.quantity >= line.maxQuantity}
                          aria-label={`Increase quantity of ${line.name}`}
                        >
                          <Plus className="size-3" strokeWidth={1.6} />
                        </button>
                      </div>
                      <span className="text-[0.82rem] font-semibold">
                        {money(line.price * line.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <footer className="border-t px-5 py-5" style={{ borderColor: "var(--line)" }}>
            <dl className="space-y-1.5 text-[0.82rem]">
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">{t("cart.subtotal")}</dt>
                <dd>{money(totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">{t("cart.shipping")}</dt>
                <dd>{totals.shipping === 0 ? t("cart.complimentary") : money(totals.shipping)}</dd>
              </div>
              <div className="flex justify-between border-t pt-2 text-[0.95rem] font-semibold" style={{ borderColor: "var(--line)" }}>
                <dt>{t("cart.total")}</dt>
                <dd>{money(totals.total)}</dd>
              </div>
            </dl>
            <Link href="/checkout" onClick={() => setCartOpen(false)} className="btn btn-solid btn-block mt-4">
              {t("cart.checkout")}
              <ArrowRight className="size-3.5 rtl:rotate-180" strokeWidth={1.6} />
            </Link>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link href="/cart" onClick={() => setCartOpen(false)} className="btn btn-ghost btn-sm">
                {t("cart.viewBag")}
              </Link>
              <button type="button" onClick={() => setCartOpen(false)} className="btn btn-ghost btn-sm">
                {t("cart.continue")}
              </button>
            </div>
            <p className="mt-3 text-center text-[0.64rem] leading-relaxed text-[var(--muted)]">
              {locale === "ar"
                ? "الأسعار شاملة الضريبة. يُشحن الاستوديو خلال يومَي عمل للقطع المتوفرة."
                : "Taxes included. Studio dispatch within 2 working days on in-stock pieces."}
            </p>
          </footer>
        )}
      </aside>
    </div>
  );
}
