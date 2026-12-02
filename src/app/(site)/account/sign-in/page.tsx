import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/auth";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to see your orders, saved pieces and delivery addresses at Asim Jewellery Studio.",
  robots: { index: false, follow: false },
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const [{ error, next }, customer] = await Promise.all([searchParams, getCustomer()]);
  if (customer) redirect(next && next.startsWith("/") ? next : "/account");

  return (
    <div className="shell flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-[26rem]">
        <p className="eyebrow mb-3 text-[var(--accent)]">Your account</p>
        <h1 className="display-lg">Welcome back.</h1>
        <p className="lede mt-3 max-w-none text-[0.95rem]">
          Sign in to follow your orders and keep your delivery details to hand.
        </p>
        <SignInForm error={error ?? null} next={next ?? "/account"} />
        <p className="mt-6 text-[0.8rem] text-[var(--muted)]">
          New here?{" "}
          <Link href="/account/register" className="link-line text-[var(--accent)]">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
