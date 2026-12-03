import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PackageCheck, PackageSearch, Truck } from "lucide-react";
import { getCustomer } from "@/lib/auth";
import { loadStore } from "@/lib/db";
import { getI18n } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your orders",
  robots: { index: false, follow: false },
};

const STATUS_COPY: Record<string, string> = {
  PENDING: "Received — awaiting confirmation",
  CONFIRMED: "Confirmed",
  PROCESSING: "In the workshop",
  SHIPPED: "On its way",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export default async function AccountOrdersPage() {
  const { price: money, t, locale } = await getI18n();
  const customer = await getCustomer();
  if (!customer) redirect("/account/sign-in?next=/account/orders");

  const store = await loadStore();
  const orders = store.orders
    .filter((order) => order.email === customer.email)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  return (
    <div className="shell py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-3 text-[var(--accent)]">Your account</p>
          <h1 className="display-lg">Orders</h1>
        </div>
        <Link href="/account" className="btn btn-ghost btn-sm">
          Back to account
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="mt-12 border p-10 text-center" style={{ borderColor: "var(--line)" }}>
          <PackageSearch className="mx-auto size-7 text-[var(--accent)]" strokeWidth={1.2} />
          <h2 className="display-md mt-4">No orders yet.</h2>
          <p className="lede mx-auto mt-3 text-center">
            When you place an order with this email address it will appear here, with its reference and status.
          </p>
          <Link href="/shop" className="btn btn-solid btn-sm mt-6">
            Browse the collection
          </Link>
        </div>
      ) : (
        <div className="mt-10 space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="border" style={{ borderColor: "var(--line)" }}>
              <header
                className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4"
                style={{ borderColor: "var(--line)", background: "var(--surface)" }}
              >
                <div>
                  <p className="font-[family-name:var(--font-display)] text-[1.1rem]">{order.reference}</p>
                  <p className="mt-0.5 text-[0.7rem] uppercase tracking-[0.14em] text-[var(--muted)]">
                    {new Date(order.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[0.72rem] uppercase tracking-[0.14em] text-[var(--accent)]">
                  {order.status === "SHIPPED" ? (
                    <Truck className="size-3.5" strokeWidth={1.5} />
                  ) : order.status === "DELIVERED" ? (
                    <PackageCheck className="size-3.5" strokeWidth={1.5} />
                  ) : null}
                  {STATUS_COPY[order.status] ?? order.status}
                </div>
              </header>
              <div className="px-5 py-4">
                <ul className="space-y-3">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex items-center gap-4">
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image}
                          alt={item.name}
                          width={56}
                          height={56}
                          loading="lazy"
                          className="size-14 shrink-0 object-cover"
                        />
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[0.85rem]">{item.name}</p>
                        <p className="text-[0.7rem] text-[var(--muted)]">
                          {item.variant ? `${item.variant} · ` : ""}Qty {item.quantity}
                        </p>
                      </div>
                      <p className="text-[0.82rem]">{money(item.price * item.quantity)}</p>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex justify-between border-t pt-3 text-[0.85rem]" style={{ borderColor: "var(--line)" }}>
                  <span className="text-[var(--muted)]">Total</span>
                  <span className="font-semibold">{money(order.total)}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
