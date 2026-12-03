"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/components/providers";
import { useI18n } from "@/lib/i18n/provider";

export default function CartPage() {
  const { price: money, t, locale } = useI18n();
  const { lines, totals, updateQuantity, removeLine, ready } = useCart();

  return (
    <div className="shell py-12 sm:py-16">
      <div className="mb-10">
        <p className="eyebrow mb-3 text-[var(--accent)]">Shopping bag</p>
        <h1 className="display-xl">Your bag</h1>
        <p className="lede mt-3">
          {ready && totals.count > 0
            ? `${totals.count} ${totals.count === 1 ? "piece" : "pieces"}, saved on this device until checkout.`
            : "Nothing here yet — saved items persist on this device."}
        </p>
      </div>

      {!ready ? (
        <div className="space-y-3">
          <div className="skeleton h-28 w-full" />
          <div className="skeleton h-28 w-full" />
        </div>
      ) : lines.length === 0 ? (
        <div className="border py-20 text-center" style={{ borderColor: "var(--line)" }}>
          <p className="font-[family-name:var(--font-display)] text-3xl">Your bag is empty</p>
          <p className="mx-auto mt-3 max-w-[38ch] text-sm leading-relaxed text-[var(--muted)]">
            Browse the catalogue, save pieces to your wishlist, or begin with a collection.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn btn-solid btn-sm">
              Shop all jewellery
            </Link>
            <Link href="/collections" className="btn btn-ghost btn-sm">
              Explore collections
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          <div>
            <div className="hidden border-b pb-3 text-[0.6rem] uppercase tracking-[0.18em] text-[var(--muted)] sm:grid sm:grid-cols-[1fr_auto_auto] sm:gap-6" style={{ borderColor: "var(--line)" }}>
              <span>Piece</span>
              <span>Quantity</span>
              <span className="text-right">Total</span>
            </div>
            <ul className="divide-y" style={{ borderColor: "var(--line)" }}>
              {lines.map((line) => (
                <li key={line.key} className="grid grid-cols-[auto_1fr] gap-4 py-5 sm:grid-cols-[1fr_auto_auto] sm:items-center sm:gap-6">
                  <div className="col-span-2 flex gap-4 sm:col-span-1">
                    <Link href={`/products/${line.slug}`} className="shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={line.image}
                        alt={line.name}
                        className="h-[124px] w-[100px] object-cover"
                        style={{ background: "var(--surface)" }}
                        width={100}
                        height={124}
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link href={`/products/${line.slug}`} className="text-[0.92rem] font-medium hover:text-[var(--accent)]">
                        {line.name}
                      </Link>
                      {line.variantName && <p className="mt-1 text-[0.74rem] text-[var(--muted)]">{line.variantName}</p>}
                      <p className="mt-1 text-[0.78rem] text-[var(--muted)]">{money(line.price)} each</p>
                      <button
                        type="button"
                        onClick={() => removeLine(line.key)}
                        className="mt-3 inline-flex items-center gap-1.5 text-[0.64rem] uppercase tracking-[0.14em] text-[var(--muted)] hover:text-[var(--ink)]"
                      >
                        <Trash2 className="size-3" strokeWidth={1.5} />
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center border self-start" style={{ borderColor: "var(--line-strong)" }}>
                    <button
                      type="button"
                      onClick={() => updateQuantity(line.key, line.quantity - 1)}
                      className="grid size-9 place-items-center"
                      aria-label={`Reduce quantity of ${line.name}`}
                    >
                      <Minus className="size-3" strokeWidth={1.6} />
                    </button>
                    <span className="min-w-8 text-center text-[0.8rem]">{line.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(line.key, line.quantity + 1)}
                      className="grid size-9 place-items-center disabled:opacity-40"
                      disabled={line.quantity >= line.maxQuantity}
                      aria-label={`Increase quantity of ${line.name}`}
                    >
                      <Plus className="size-3" strokeWidth={1.6} />
                    </button>
                  </div>

                  <p className="self-start text-right text-[0.9rem] font-semibold sm:min-w-[110px]">
                    {money(line.price * line.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-ghost btn-sm">
                Continue shopping
              </Link>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Order summary">
            <div className="border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
              <h2 className="text-[0.7rem] uppercase tracking-[0.18em] text-[var(--muted)]">Order summary</h2>
              <dl className="mt-4 space-y-2.5 text-[0.86rem]">
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">Subtotal</dt>
                  <dd>{money(totals.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">Shipping</dt>
                  <dd>{totals.shipping === 0 ? "Complimentary" : money(totals.shipping)}</dd>
                </div>
                <div className="flex justify-between border-t pt-3 text-[1rem] font-semibold" style={{ borderColor: "var(--line)" }}>
                  <dt>Total</dt>
                  <dd>{money(totals.total)}</dd>
                </div>
              </dl>

              {!totals.qualifiesForFreeShipping && (
                <p className="mt-3 text-[0.72rem] text-[var(--accent)]">
                  Add {money(totals.freeShippingRemaining)} for complimentary shipping.
                </p>
              )}

              <Link href="/checkout" className="btn btn-solid btn-block mt-5">
                Proceed to checkout
                <ArrowRight className="size-3.5" />
              </Link>
              <p className="mt-3 text-center text-[0.64rem] leading-relaxed text-[var(--muted)]">
                Taxes included. You can review every detail before placing the order.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
