"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { loginCustomer } from "@/lib/customer/actions";

export function SignInForm({ error, next }: { error: string | null; next: string }) {
  const [message, formAction, pending] = useActionState(loginCustomer, error);

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <input type="hidden" name="next" value={next} />
      {message && (
        <p role="alert" className="border px-4 py-2.5 text-[0.78rem]" style={{ borderColor: "#b45b52", color: "#b45b52" }}>
          {message}
        </p>
      )}
      <div>
        <label htmlFor="signin-email" className="field-label">
          Email
        </label>
        <input id="signin-email" name="email" type="email" autoComplete="email" required className="field" />
      </div>
      <div>
        <label htmlFor="signin-password" className="field-label">
          Password
        </label>
        <input
          id="signin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="field"
        />
      </div>
      <button type="submit" disabled={pending} className="btn btn-solid w-full disabled:opacity-60">
        {pending ? <Loader2 className="size-3.5 animate-spin" /> : null}
        {pending ? "Signing in" : "Sign in"}
      </button>
    </form>
  );
}
