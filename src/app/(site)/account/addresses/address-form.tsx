"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import type { CustomerAddress } from "@/lib/store-types";
import { saveAddress } from "@/lib/customer/actions";

export function AddressForm({ address }: { address: CustomerAddress | null }) {
  const [message, formAction, pending] = useActionState(saveAddress, null);

  return (
    <form action={formAction} className="space-y-3.5">
      {message && (
        <p role="alert" className="border px-4 py-2.5 text-[0.78rem]" style={{ borderColor: "#b45b52", color: "#b45b52" }}>
          {message}
        </p>
      )}
      {address ? <input type="hidden" name="id" value={address.id} /> : null}
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="addr-label" className="field-label">
            Label
          </label>
          <input id="addr-label" name="label" defaultValue={address?.label ?? "Home"} required className="field" />
        </div>
        <div>
          <label htmlFor="addr-name" className="field-label">
            Recipient
          </label>
          <input id="addr-name" name="name" defaultValue={address?.name ?? ""} autoComplete="name" required className="field" />
        </div>
      </div>
      <div>
        <label htmlFor="addr-line1" className="field-label">
          Street address
        </label>
        <input
          id="addr-line1"
          name="line1"
          defaultValue={address?.line1 ?? ""}
          autoComplete="address-line1"
          required
          className="field"
        />
      </div>
      <div>
        <label htmlFor="addr-line2" className="field-label">
          Apartment, suite, landmark <span className="normal-case tracking-normal">(optional)</span>
        </label>
        <input id="addr-line2" name="line2" defaultValue={address?.line2 ?? ""} autoComplete="address-line2" className="field" />
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="addr-city" className="field-label">
            City
          </label>
          <input id="addr-city" name="city" defaultValue={address?.city ?? ""} autoComplete="address-level2" required className="field" />
        </div>
        <div>
          <label htmlFor="addr-region" className="field-label">
            Province / state
          </label>
          <input id="addr-region" name="region" defaultValue={address?.region ?? ""} autoComplete="address-level1" className="field" />
        </div>
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="addr-postal" className="field-label">
            Postal code
          </label>
          <input id="addr-postal" name="postalCode" defaultValue={address?.postalCode ?? ""} autoComplete="postal-code" className="field" />
        </div>
        <div>
          <label htmlFor="addr-country" className="field-label">
            Country
          </label>
          <input id="addr-country" name="country" defaultValue={address?.country ?? "Pakistan"} autoComplete="country-name" required className="field" />
        </div>
      </div>
      <div>
        <label htmlFor="addr-phone" className="field-label">
          Phone <span className="normal-case tracking-normal">(for the courier)</span>
        </label>
        <input id="addr-phone" name="phone" type="tel" defaultValue={address?.phone ?? ""} autoComplete="tel" className="field" />
      </div>
      <label className="flex items-center gap-2.5 text-[0.78rem] text-[var(--ink-soft)]">
        <input type="checkbox" name="isDefault" defaultChecked={address?.isDefault ?? false} className="size-3.5 accent-[var(--accent)]" />
        Use as my default delivery address
      </label>
      <button type="submit" disabled={pending} className="btn btn-solid w-full disabled:opacity-60">
        {pending ? <Loader2 className="size-3.5 animate-spin" /> : null}
        {pending ? "Saving" : address ? "Save changes" : "Add address"}
      </button>
    </form>
  );
}
