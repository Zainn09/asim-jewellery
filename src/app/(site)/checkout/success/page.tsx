import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Order received",
  robots: { index: false, follow: false },
};

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;

  return (
    <div className="shell flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <CheckCircle2 className="size-10 text-[var(--accent)]" strokeWidth={1.1} />
      <p className="eyebrow mb-3 mt-6 text-[var(--accent)]">Order received</p>
      <h1 className="display-xl max-w-[20ch]">Thank you — the studio has your order.</h1>
      <p className="lede mx-auto mt-4 text-center">
        {ref ? (
          <>
            Your reference is <strong className="text-[var(--ink)]">{ref}</strong>. We confirm each order by hand
            before dispatch, and you will hear from us within one working day.
          </>
        ) : (
          "We confirm each order by hand before dispatch and will be in touch within one working day."
        )}
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn btn-solid btn-sm">
          Continue shopping
        </Link>
        <Link href="/contact" className="btn btn-ghost btn-sm">
          Contact the studio
        </Link>
      </div>
      <p className="mt-8 max-w-[44ch] text-[0.68rem] leading-relaxed text-[var(--muted)]">
        Keep your reference for any correspondence. If you chose a studio invoice, bank transfer details follow in the
        confirmation email.
      </p>
    </div>
  );
}
