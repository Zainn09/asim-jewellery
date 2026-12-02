"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { registerCustomer } from "@/lib/customer/actions";

export function RegisterForm() {
  const [message, formAction, pending] = useActionState(registerCustomer, null);

  return (
    <form action={formAction} className="mt-8 space-y-4">
      {message && (
        <p role="alert" className="border px-4 py-2.5 text-[0.78rem]" style={{ borderColor: "#b45b52", color: "#b45b52" }}>
          {message}
        </p>
      )}
      <div>
        <label htmlFor="register-name" className="field-label">
          Full name
        </label>
        <input id="register-name" name="name" autoComplete="name" required className="field" />
      </div>
      <div>
        <label htmlFor="register-email" className="field-label">
          Email
        </label>
        <input id="register-email" name="email" type="email" autoComplete="email" required className="field" />
      </div>
      <div>
        <label htmlFor="register-password" className="field-label">
          Password
        </label>
        <input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          className="field"
        />
        <p className="mt-1.5 text-[0.68rem] text-[var(--muted)]">At least 8 characters.</p>
      </div>
      <button type="submit" disabled={pending} className="btn btn-solid w-full disabled:opacity-60">
        {pending ? <Loader2 className="size-3.5 animate-spin" /> : null}
        {pending ? "Creating your account" : "Create account"}
      </button>
      <p className="text-[0.68rem] leading-relaxed text-[var(--muted)]">
        By continuing you agree to our{" "}
        <Link href="/pages/terms" className="link-line">
          terms
        </Link>{" "}
        and{" "}
        <Link href="/pages/privacy-policy" className="link-line">
          privacy policy
        </Link>
        .
      </p>
    </form>
  );
}
