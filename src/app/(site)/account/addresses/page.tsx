import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MapPin, Trash2 } from "lucide-react";
import { getCustomer } from "@/lib/auth";
import { deleteAddress, setDefaultAddress } from "@/lib/customer/actions";
import { AddressForm } from "./address-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Delivery addresses",
  robots: { index: false, follow: false },
};

export default async function AddressesPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; saved?: string; removed?: string }>;
}) {
  const customer = await getCustomer();
  if (!customer) redirect("/account/sign-in?next=/account/addresses");

  const { edit, saved, removed } = await searchParams;
  const editing = customer.addresses.find((address) => address.id === edit);

  return (
    <div className="shell py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-3 text-[var(--accent)]">Your account</p>
          <h1 className="display-lg">Delivery addresses</h1>
        </div>
        <Link href="/account" className="btn btn-ghost btn-sm">
          Back to account
        </Link>
      </div>

      {(saved || removed) && (
        <p
          role="status"
          className="mt-6 border px-4 py-2.5 text-[0.78rem] text-[var(--accent)]"
          style={{ borderColor: "var(--accent)" }}
        >
          {saved ? "Address saved." : "Address removed."}
        </p>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <h2 className="eyebrow mb-4 text-[var(--muted)]">Saved addresses</h2>
          {customer.addresses.length === 0 ? (
            <div className="border p-8" style={{ borderColor: "var(--line)" }}>
              <MapPin className="size-6 text-[var(--accent)]" strokeWidth={1.2} />
              <p className="mt-3 text-[0.85rem] text-[var(--muted)]">
                No addresses saved yet. Add one and it will be offered at checkout.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {customer.addresses.map((address) => (
                <li key={address.id} className="border p-5" style={{ borderColor: "var(--line)" }}>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="flex items-center gap-2 text-[0.9rem] font-semibold">
                        {address.label}
                        {address.isDefault && (
                          <span
                            className="border px-1.5 py-0.5 text-[0.6rem] uppercase tracking-[0.12em] text-[var(--accent)]"
                            style={{ borderColor: "var(--accent)" }}
                          >
                            Default
                          </span>
                        )}
                      </p>
                      <p className="mt-1.5 text-[0.82rem] leading-relaxed text-[var(--ink-soft)]">
                        {address.name}
                        <br />
                        {address.line1}
                        {address.line2 ? (
                          <>
                            <br />
                            {address.line2}
                          </>
                        ) : null}
                        <br />
                        {[address.city, address.region, address.postalCode].filter(Boolean).join(", ")}
                        <br />
                        {address.country}
                        {address.phone ? ` · ${address.phone}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-4 text-[0.72rem] uppercase tracking-[0.12em]">
                    <Link href={`/account/addresses?edit=${address.id}`} className="link-line text-[var(--accent)]">
                      Edit
                    </Link>
                    {!address.isDefault && (
                      <form action={setDefaultAddress}>
                        <input type="hidden" name="id" value={address.id} />
                        <button type="submit" className="link-line uppercase tracking-[0.12em]">
                          Make default
                        </button>
                      </form>
                    )}
                    <form action={deleteAddress}>
                      <input type="hidden" name="id" value={address.id} />
                      <button
                        type="submit"
                        className="link-line flex items-center gap-1.5 uppercase tracking-[0.12em] text-[var(--muted)]"
                      >
                        <Trash2 className="size-3" strokeWidth={1.5} />
                        Remove
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h2 className="eyebrow mb-4 text-[var(--muted)]">{editing ? "Edit address" : "Add an address"}</h2>
          <AddressForm key={editing?.id ?? "new"} address={editing ?? null} />
        </div>
      </div>
    </div>
  );
}
