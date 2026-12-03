import { loadStore } from "@/lib/db";
import { updateOrder } from "@/lib/admin/actions";
import { formatDate, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STATUSES = ["PENDING", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"];
const PAYMENTS = ["UNPAID", "PAID", "REFUNDED"];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status = "" } = await searchParams;
  const store = await loadStore();
  const orders = store.orders.filter((order) => (status ? order.status === status : true));

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2 text-[var(--accent)]">Commerce</p>
          <h1 className="display-lg">Orders</h1>
          <p className="mt-2 text-[0.84rem] text-[var(--muted)]">
            {store.orders.length} total · {store.orders.filter((order) => order.status === "PENDING").length} awaiting confirmation
          </p>
        </div>
        <nav className="flex flex-wrap gap-1.5">
          <a href="/admin/orders" className="btn btn-ghost btn-sm" style={!status ? { borderColor: "var(--accent)", color: "var(--accent)" } : undefined}>
            All
          </a>
          {STATUSES.slice(0, 4).map((value) => (
            <a
              key={value}
              href={`/admin/orders?status=${value}`}
              className="btn btn-ghost btn-sm"
              style={status === value ? { borderColor: "var(--accent)", color: "var(--accent)" } : undefined}
            >
              {value.toLowerCase()}
            </a>
          ))}
        </nav>
      </div>

      {orders.length === 0 ? (
        <div className="border py-16 text-center" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
          <p className="text-[0.86rem] text-[var(--muted)]">No orders in this view yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <article key={order.id} className="border" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
              <header className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3" style={{ borderColor: "var(--line)" }}>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-[0.76rem]">{order.reference}</span>
                  <span className="badge" style={order.status === "DELIVERED" ? { borderColor: "var(--accent)", color: "var(--accent)" } : undefined}>
                    {order.status.toLowerCase()}
                  </span>
                  <span className="text-[0.68rem] uppercase tracking-[0.12em] text-[var(--muted)]">{order.paymentMethod}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[0.76rem] font-semibold">{formatPrice(order.total)}</span>
                  <span className="text-[0.68rem] text-[var(--muted)]">{formatDate(order.createdAt)}</span>
                </div>
              </header>
              <div className="grid gap-4 p-4 lg:grid-cols-[1.3fr_1fr]">
                <div>
                  <p className="text-[0.82rem] font-medium">{order.customerName}</p>
                  <p className="mt-1 text-[0.74rem] leading-relaxed text-[var(--muted)]">
                    {order.email}
                    {order.phone ? ` · ${order.phone}` : ""}
                    <br />
                    {order.address}, {order.city}
                    {order.governorate ? `, ${order.governorate}` : ""}
                    {order.postalCode ? ` ${order.postalCode}` : ""}, {order.country}
                  </p>
                  {order.notes && (
                    <p className="mt-2 border-l pl-3 text-[0.74rem] italic text-[var(--muted)]" style={{ borderColor: "var(--line-strong)" }}>
                      {order.notes}
                    </p>
                  )}
                  <ul className="mt-3 space-y-1.5">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex items-center gap-2.5 text-[0.76rem]">
                        {item.image && <img src={item.image} alt="" className="size-8 object-cover" width={32} height={32} />}
                        <span className="flex-1">
                          {item.name}
                          {item.variant ? ` · ${item.variant}` : ""} × {item.quantity}
                        </span>
                        <span>{formatPrice(item.price * item.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <form action={updateOrder} className="space-y-2 self-start">
                  <input type="hidden" name="id" value={order.id} />
                  <div>
                    <label className="field-label" htmlFor={`status-${order.id}`}>Fulfilment</label>
                    <select id={`status-${order.id}`} name="status" defaultValue={order.status} className="field">
                      {STATUSES.map((value) => (
                        <option key={value} value={value}>{value.toLowerCase()}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="field-label" htmlFor={`pay-${order.id}`}>Payment</label>
                    <select id={`pay-${order.id}`} name="paymentStatus" defaultValue={order.paymentStatus} className="field">
                      {PAYMENTS.map((value) => (
                        <option key={value} value={value}>{value.toLowerCase()}</option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className="btn btn-solid btn-sm btn-block">Update order</button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
