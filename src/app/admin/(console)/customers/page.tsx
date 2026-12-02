import Link from "next/link";
import { MapPin, Search, Users } from "lucide-react";
import { loadStore } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const store = await loadStore();
  const needle = q.trim().toLowerCase();

  const rows = store.customers
    .map((customer) => {
      const orders = store.orders.filter((order) => order.email === customer.email);
      const spend = orders
        .filter((order) => order.status !== "CANCELLED")
        .reduce((sum, order) => sum + order.total, 0);
      return {
        ...customer,
        orders,
        spend,
        lastOrder: orders.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0],
      };
    })
    .filter((customer) =>
      needle
        ? customer.name.toLowerCase().includes(needle) || customer.email.toLowerCase().includes(needle)
        : true,
    )
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  const withOrders = rows.filter((row) => row.orders.length > 0).length;
  const lifetime = rows.reduce((sum, row) => sum + row.spend, 0);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2 text-[var(--accent)]">Audience</p>
          <h1 className="display-lg">Customers</h1>
          <p className="mt-2 text-[0.84rem] text-[var(--muted)]">
            {store.customers.length} registered · {withOrders} with orders · {formatPrice(lifetime)} lifetime
          </p>
        </div>
        <form className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-[var(--muted)]" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Name or email"
              aria-label="Search customers"
              className="field max-w-[220px] pl-9"
            />
          </div>
          <button type="submit" className="btn btn-ghost btn-sm">
            Search
          </button>
        </form>
      </div>

      {rows.length === 0 ? (
        <div className="border p-12 text-center" style={{ borderColor: "var(--line)" }}>
          <Users className="mx-auto size-7 text-[var(--accent)]" strokeWidth={1.2} />
          <h2 className="display-md mt-4">{needle ? "No matching customers" : "No customers yet"}</h2>
          <p className="mx-auto mt-3 max-w-[42ch] text-[0.84rem] leading-relaxed text-[var(--muted)]">
            {needle
              ? "Try a different name or email address."
              : "Accounts appear here as soon as someone registers on the storefront."}
          </p>
          {needle ? (
            <Link href="/admin/customers" className="btn btn-ghost btn-sm mt-5">
              Clear search
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="overflow-x-auto border" style={{ borderColor: "var(--line)" }}>
          <table className="w-full min-w-[760px] text-left text-[0.82rem]">
            <thead>
              <tr className="border-b text-[0.64rem] uppercase tracking-[0.14em] text-[var(--muted)]" style={{ borderColor: "var(--line)" }}>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-4 py-3 font-medium">Orders</th>
                <th className="px-4 py-3 font-medium">Lifetime</th>
                <th className="px-4 py-3 font-medium">Last order</th>
                <th className="px-4 py-3 font-medium">Addresses</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((customer) => (
                <tr key={customer.id} className="border-b last:border-b-0" style={{ borderColor: "var(--line)" }}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{customer.name}</p>
                    <p className="text-[0.74rem] text-[var(--muted)]">{customer.email}</p>
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">{formatDate(customer.createdAt)}</td>
                  <td className="px-4 py-3">{customer.orders.length}</td>
                  <td className="px-4 py-3">{customer.spend ? formatPrice(customer.spend) : "—"}</td>
                  <td className="px-4 py-3 text-[var(--muted)]">
                    {customer.lastOrder ? (
                      <span className="flex flex-col">
                        <span className="text-[var(--ink)]">{customer.lastOrder.reference}</span>
                        <span className="text-[0.72rem]">{formatDate(customer.lastOrder.createdAt)}</span>
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {customer.addresses.length ? (
                      <span className="flex items-center gap-1.5 text-[var(--muted)]">
                        <MapPin className="size-3.5" strokeWidth={1.4} />
                        {customer.addresses.length} saved
                      </span>
                    ) : (
                      <span className="text-[var(--muted)]">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-5 max-w-[70ch] text-[0.7rem] leading-relaxed text-[var(--muted)]">
        Customer passwords are stored as bcrypt hashes and are never readable from this console. Deleting an account is
        done from the database so the audit trail of its orders stays intact.
      </p>
    </div>
  );
}
