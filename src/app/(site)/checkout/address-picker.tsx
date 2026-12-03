"use client";

import type { CustomerAddress } from "@/lib/store-types";

/**
 * Offers the addresses saved to a signed-in account. Choosing one fills the
 * delivery fields; the shopper can still edit everything afterwards.
 */
export function AddressPicker({
  addresses,
  onPick,
}: {
  addresses: CustomerAddress[];
  onPick: (address: CustomerAddress) => void;
}) {
  if (addresses.length === 0) return null;

  return (
    <div className="border p-4" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
      <p className="eyebrow mb-2.5 text-[var(--accent)]">Deliver to a saved address</p>
      <div className="flex flex-wrap gap-2">
        {addresses.map((address) => (
          <button
            key={address.id}
            type="button"
            onClick={() => onPick(address)}
            className="border px-3 py-2 text-left text-[0.74rem] leading-snug transition-colors hover:border-[var(--accent)]"
            style={{ borderColor: "var(--line)" }}
          >
            <span className="block font-semibold uppercase tracking-[0.12em]">{address.label}</span>
            <span className="text-[var(--muted)]">
              {address.city} · {address.line1}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
