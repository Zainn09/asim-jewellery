import Link from "next/link";
import { ArrowUpRight, Boxes, CircleAlert, MessageSquare, ShoppingCart, Users } from "lucide-react";
import { loadStore, publishedProducts } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverview() {
  const store = await loadStore();
  const published = publishedProducts(store);
  const drafts = store.products.filter((product) => product.status === "DRAFT");
  const lowStock = published.filter((product) => product.stock <= 2);
  const newEnquiries = store.enquiries.filter((enquiry) => enquiry.status === "NEW");
  const pendingOrders = store.orders.filter((order) => order.status === "PENDING");
  const revenue = store.orders
    .filter((order) => order.status !== "CANCELLED")
    .reduce((sum, order) => sum + order.total, 0);
  const customers = new Set(store.orders.map((order) => order.email));

  const stats = [
    { label: "Revenue", value: formatPrice(revenue), note: `${store.orders.length} orders`, icon: ShoppingCart, href: "/admin/orders" },
    { label: "Published pieces", value: String(published.length), note: `${drafts.length} drafts`, icon: Boxes, href: "/admin/products" },
    { label: "Awaiting confirmation", value: String(pendingOrders.length), note: "orders to confirm", icon: CircleAlert, href: "/admin/orders?status=PENDING" },
    { label: "New enquiries", value: String(newEnquiries.length), note: `${store.subscribers.length} subscribers`, icon: MessageSquare, href: "/admin/enquiries" },
  ];

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2 text-[var(--accent)]">Overview</p>
          <h1 className="display-lg">The studio today</h1>
          <p className="mt-2 text-[0.84rem] text-[var(--muted)]">
            {customers.size} customers · {store.products.length} pieces in the catalogue
          </p>
        </div>
        <Link href="/admin/products/new" className="btn btn-solid btn-sm">
          Add a piece
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="group border p-5 transition-colors hover:border-[var(--accent)]" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
            <div className="flex items-start justify-between">
              <p className="text-[0.6rem] uppercase tracking-[0.18em] text-[var(--muted)]">{stat.label}</p>
              <stat.icon className="size-4 text-[var(--accent)]" strokeWidth={1.3} />
            </div>
            <p className="mt-4 font-[family-name:var(--font-display)] text-[1.9rem] leading-none">{stat.value}</p>
            <p className="mt-2 text-[0.68rem] text-[var(--muted)]">{stat.note}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="border" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
          <header className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "var(--line)" }}>
            <h2 className="text-[0.7rem] uppercase tracking-[0.16em]">Recent orders</h2>
            <Link href="/admin/orders" className="link-line text-[0.6rem] text-[var(--accent)]">
              All orders
            </Link>
          </header>
          {store.orders.length === 0 ? (
            <p className="px-5 py-10 text-center text-[0.82rem] text-[var(--muted)]">
              No orders yet. Orders placed on the storefront appear here immediately.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[0.8rem]">
                <thead>
                  <tr className="border-b text-[0.58rem] uppercase tracking-[0.16em] text-[var(--muted)]" style={{ borderColor: "var(--line)" }}>
                    <th className="px-5 py-2.5 font-medium">Reference</th>
                    <th className="px-3 py-2.5 font-medium">Customer</th>
                    <th className="px-3 py-2.5 font-medium">Total</th>
                    <th className="px-3 py-2.5 font-medium">Status</th>
                    <th className="px-5 py-2.5 text-right font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {store.orders.slice(0, 6).map((order) => (
                    <tr key={order.id} className="border-b last:border-0" style={{ borderColor: "var(--line)" }}>
                      <td className="px-5 py-3 font-mono text-[0.72rem]">{order.reference}</td>
                      <td className="px-3 py-3">{order.customerName}</td>
                      <td className="px-3 py-3">{formatPrice(order.total)}</td>
                      <td className="px-3 py-3">
                        <StatusPill status={order.status} />
                      </td>
                      <td className="px-5 py-3 text-right text-[0.7rem] text-[var(--muted)]">{formatDate(order.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className="border" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
            <header className="border-b px-5 py-4" style={{ borderColor: "var(--line)" }}>
              <h2 className="text-[0.7rem] uppercase tracking-[0.16em]">Low stock</h2>
            </header>
            {lowStock.length === 0 ? (
              <p className="px-5 py-8 text-center text-[0.8rem] text-[var(--muted)]">Everything is comfortably in stock.</p>
            ) : (
              <ul className="divide-y" style={{ borderColor: "var(--line)" }}>
                {lowStock.slice(0, 5).map((product) => (
                  <li key={product.id} className="flex items-center gap-3 px-5 py-3">
                    <img src={product.images[0]?.url} alt="" className="size-9 object-cover" width={36} height={36} />
                    <Link href={`/admin/products/${product.id}`} className="min-w-0 flex-1 truncate text-[0.8rem] hover:text-[var(--accent)]">
                      {product.name}
                    </Link>
                    <span className="badge">{product.stock} left</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="border p-5" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
            <h2 className="text-[0.7rem] uppercase tracking-[0.16em]">Catalogue health</h2>
            <dl className="mt-4 space-y-2.5 text-[0.8rem]">
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">Products</dt>
                <dd>{store.products.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">Categories</dt>
                <dd>{store.categories.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">Collections</dt>
                <dd>{store.collections.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">Articles</dt>
                <dd>{store.articles.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">Subscribers</dt>
                <dd>{store.subscribers.length}</dd>
              </div>
            </dl>
            <Link href="/admin/settings" className="link-line mt-5 text-[0.6rem] text-[var(--accent)]">
              Store settings
              <ArrowUpRight className="size-3" />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone =
    status === "DELIVERED"
      ? { border: "var(--accent)", color: "var(--accent)" }
      : status === "CANCELLED"
        ? { border: "#b45b52", color: "#b45b52" }
        : { border: "var(--line-strong)", color: "var(--ink)" };
  return (
    <span className="inline-flex border px-2 py-0.5 text-[0.56rem] uppercase tracking-[0.14em]" style={{ borderColor: tone.border, color: tone.color }}>
      {status.toLowerCase()}
    </span>
  );
}
