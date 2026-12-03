"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, ChevronLeft, Loader2, Lock } from "lucide-react";
import { useCart, useUI } from "@/components/providers";
import { useI18n } from "@/lib/i18n/provider";
import { OMAN_GOVERNORATES } from "@/lib/oman";
import type { CustomerAddress } from "@/lib/store-types";
import { AddressPicker } from "./address-picker";

/**
 * Checkout collects delivery details and creates a real order in the store.
 * Payment is taken on delivery or by studio invoice — card data is never
 * collected in this storefront (see CHECKOUT_MODE in .env.example).
 */
export default function CheckoutPage() {
  const { price: money, t, locale } = useI18n();
  const { lines, totals, clearCart, ready } = useCart();
  const { toast } = useUI();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [form, setForm] = useState({
    customerName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    governorate: "Muscat",
    postalCode: "",
    country: "Oman",
    notes: "",
    paymentMethod: "COD" as "COD" | "MANUAL",
  });

  // Signed-in shoppers can start from a saved address instead of retyping it.
  const [savedAddresses, setSavedAddresses] = useState<CustomerAddress[]>([]);
  useEffect(() => {
    let active = true;
    fetch("/api/account/addresses")
      .then((response) => (response.ok ? response.json() : { addresses: [] }))
      .then((data: { addresses?: CustomerAddress[] }) => {
        if (active) setSavedAddresses(data.addresses ?? []);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const useSavedAddress = (address: CustomerAddress) => {
    setForm((current) => ({
      ...current,
      customerName: address.name,
      phone: address.phone ?? current.phone,
      address: [address.line1, address.line2].filter(Boolean).join(", "),
      city: address.city,
      postalCode: address.postalCode ?? "",
      country: address.country,
    }));
    setFieldError(null);
  };

  const update = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setFieldError(null);
    setError(null);
  };

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (lines.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: lines.map((line) => ({
            productId: line.productId,
            variantId: line.variantId,
            quantity: line.quantity,
          })),
        }),
      });
      const data = (await response.json()) as { order?: { reference: string; total: number }; error?: string; field?: string };
      if (!response.ok || !data.order) {
        setError(data.error ?? "We could not place the order. Please try again.");
        setFieldError(data.field ?? null);
        toast(data.error ?? "Order could not be placed", "error");
        return;
      }
      clearCart();
      sessionStorage.setItem(
        "ajs.lastOrder",
        JSON.stringify({ reference: data.order.reference, total: data.order.total, email: form.email }),
      );
      router.push(`/checkout/success?ref=${encodeURIComponent(data.order.reference)}`);
    } catch {
      setError("We could not reach the studio. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (ready && lines.length === 0) {
    return (
      <div className="shell py-24 text-center">
        <p className="font-[family-name:var(--font-display)] text-3xl">There is nothing to check out yet.</p>
        <p className="mx-auto mt-3 max-w-[36ch] text-sm text-[var(--muted)]">
          Add a piece to your bag and return here — your selection is kept on this device.
        </p>
        <Link href="/shop" className="btn btn-solid btn-sm mt-7">
          Shop all jewellery
        </Link>
      </div>
    );
  }

  const fieldStyle = (name: string) =>
    fieldError === name ? { borderColor: "#b45b52" } : undefined;

  return (
    <form onSubmit={onSubmit} className="shell py-10 sm:py-14">
      <Link href="/cart" className="link-line mb-8 text-[var(--muted)] hover:text-[var(--accent)]">
        <ChevronLeft className="size-3.5" />
        Back to bag
      </Link>

      <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div>
          <p className="eyebrow mb-3 text-[var(--accent)]">Checkout</p>
          <h1 className="display-xl mb-8">Delivery details</h1>

          <AddressPicker addresses={savedAddresses} onPick={useSavedAddress} />

          <fieldset className={`space-y-4 ${savedAddresses.length ? "mt-6" : ""}`}>
            <legend className="sr-only">Contact and delivery</legend>
            <div>
              <label htmlFor="customerName" className="field-label">
                Full name
              </label>
              <input
                id="customerName"
                required
                value={form.customerName}
                onChange={(event) => update("customerName", event.target.value)}
                className="field"
                style={fieldStyle("customerName")}
                autoComplete="name"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="email" className="field-label">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(event) => update("email", event.target.value)}
                  className="field"
                  style={fieldStyle("email")}
                  autoComplete="email"
                />
              </div>
              <div>
                <label htmlFor="phone" className="field-label">
                  Phone (optional)
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={form.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  className="field"
                  autoComplete="tel"
                />
              </div>
            </div>
            <div>
              <label htmlFor="address" className="field-label">
                Address
              </label>
              <textarea
                id="address"
                required
                rows={3}
                value={form.address}
                onChange={(event) => update("address", event.target.value)}
                className="field resize-none"
                style={fieldStyle("address")}
                autoComplete="street-address"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="city" className="field-label">
                  {t("checkout.city")}
                </label>
                <input
                  id="city"
                  required
                  value={form.city}
                  onChange={(event) => update("city", event.target.value)}
                  className="field"
                  style={fieldStyle("city")}
                  autoComplete="address-level2"
                />
              </div>
              <div>
                <label htmlFor="governorate" className="field-label">
                  {t("checkout.governorate")}
                </label>
                <select
                  id="governorate"
                  value={form.governorate}
                  onChange={(event) => update("governorate", event.target.value)}
                  className="field"
                  autoComplete="address-level1"
                >
                  {OMAN_GOVERNORATES.map((entry) => (
                    <option key={entry.value} value={entry.value}>
                      {locale === "ar" ? entry.ar : entry.en}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="country" className="field-label">
                  Country
                </label>
                <input
                  id="country"
                  value={form.country}
                  onChange={(event) => update("country", event.target.value)}
                  className="field"
                  autoComplete="country-name"
                />
              </div>
            </div>
            <div>
              <label htmlFor="notes" className="field-label">
                Order notes (optional)
              </label>
              <textarea
                id="notes"
                rows={2}
                value={form.notes}
                onChange={(event) => update("notes", event.target.value)}
                placeholder="Gift note, engraving instructions, delivery preferences…"
                className="field resize-none"
              />
            </div>
          </fieldset>

          <fieldset className="mt-8">
            <legend className="field-label">Payment</legend>
            <div className="space-y-2">
              {[
                { value: "COD", title: "Cash on delivery", copy: "Pay the courier when your order arrives. Available across Oman." },
                { value: "MANUAL", title: "Studio invoice", copy: "We send bank transfer details by email after confirming stock and engraving." },
              ].map((option) => (
                <label
                  key={option.value}
                  className="flex cursor-pointer items-start gap-3 border p-4 transition-colors"
                  style={{
                    borderColor: form.paymentMethod === option.value ? "var(--accent)" : "var(--line)",
                    background: form.paymentMethod === option.value ? "var(--accent-soft)" : "transparent",
                  }}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={option.value}
                    checked={form.paymentMethod === option.value}
                    onChange={() => update("paymentMethod", option.value)}
                    className="sr-only"
                  />
                  <span
                    className="mt-0.5 grid size-3.5 shrink-0 place-items-center rounded-full border"
                    style={{ borderColor: form.paymentMethod === option.value ? "var(--accent)" : "var(--line-strong)" }}
                  >
                    {form.paymentMethod === option.value && <span className="size-1.5 rounded-full bg-[var(--accent)]" />}
                  </span>
                  <span>
                    <span className="block text-[0.84rem] font-medium">{option.title}</span>
                    <span className="mt-1 block text-[0.74rem] leading-relaxed text-[var(--muted)]">{option.copy}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-3 flex items-start gap-2 text-[0.68rem] leading-relaxed text-[var(--muted)]">
              <Lock className="mt-0.5 size-3 shrink-0 text-[var(--accent)]" strokeWidth={1.5} />
              Card details are never entered into this storefront. If card payment is enabled, you are redirected to the
              payment provider.
            </p>
          </fieldset>

          {error && (
            <p role="alert" className="mt-5 border px-4 py-3 text-[0.8rem]" style={{ borderColor: "#b45b52", color: "#b45b52" }}>
              {error}
            </p>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Order summary">
          <div className="border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <h2 className="text-[0.7rem] uppercase tracking-[0.18em] text-[var(--muted)]">Your order</h2>
            <ul className="mt-4 divide-y" style={{ borderColor: "var(--line)" }}>
              {lines.map((line) => (
                <li key={line.key} className="flex gap-3 py-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={line.image} alt={line.name} className="h-16 w-14 object-cover" style={{ background: "var(--bg)" }} loading="lazy" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.8rem]">{line.name}</p>
                    <p className="text-[0.68rem] text-[var(--muted)]">
                      {line.variantName ? `${line.variantName} · ` : ""}Qty {line.quantity}
                    </p>
                  </div>
                  <p className="text-[0.8rem]">{money(line.price * line.quantity)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-2 border-t pt-4 text-[0.84rem]" style={{ borderColor: "var(--line)" }}>
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">Subtotal</dt>
                <dd>{money(totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">Shipping</dt>
                <dd>{totals.shipping === 0 ? "Complimentary" : money(totals.shipping)}</dd>
              </div>
              <div className="flex justify-between text-[1rem] font-semibold">
                <dt>Total</dt>
                <dd>{money(totals.total)}</dd>
              </div>
            </dl>
            <button type="submit" className="btn btn-solid btn-block mt-5" disabled={submitting}>
              {submitting ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
              {submitting ? "Placing order" : "Place order"}
            </button>
            <p className="mt-3 text-center text-[0.64rem] leading-relaxed text-[var(--muted)]">
              You will receive an order reference by email. The studio confirms each order by hand before dispatch.
            </p>
          </div>
        </aside>
      </div>
    </form>
  );
}
