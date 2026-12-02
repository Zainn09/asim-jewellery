import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/auth";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create an Asim Jewellery Studio account to keep your orders and delivery details together.",
  robots: { index: false, follow: false },
};

export default async function RegisterPage() {
  const customer = await getCustomer();
  if (customer) redirect("/account");

  return (
    <div className="shell flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-[26rem]">
        <p className="eyebrow mb-3 text-[var(--accent)]">Your account</p>
        <h1 className="display-lg">Begin your story.</h1>
        <p className="lede mt-3 max-w-none text-[0.95rem]">
          An account keeps your order history and delivery addresses together. Nothing else is shared, ever.
        </p>
        <RegisterForm />
        <p className="mt-6 text-[0.8rem] text-[var(--muted)]">
          Already have an account?{" "}
          <Link href="/account/sign-in" className="link-line text-[var(--accent)]">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
