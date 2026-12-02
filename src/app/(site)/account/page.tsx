import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardList, Heart, Mail, PackageSearch, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Your account",
  description: "Track an order, keep a wishlist and contact the Asim Jewellery Studio directly.",
  robots: { index: true, follow: true },
};

/**
 * Account entry point. Deliberately honest about what exists: guest wishes are
 * device-local, order tracking is by reference, and there is no fake login form
 * pretending to authenticate against nothing.
 */
export default function AccountPage() {
  return (
    <div className="shell py-12 sm:py-16">
      <div className="max-w-[46rem]">
        <p className="eyebrow mb-3 text-[var(--accent)]">Your account</p>
        <h1 className="display-xl">
          Keep track of the pieces
          <span className="italic-accent text-[var(--accent)]"> you love.</span>
        </h1>
        <p className="lede mt-4">
          This storefront keeps your bag and wishlist on your device, and confirms every order by hand. More account
          features arrive with the studio console — here is everything available today.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Heart,
            title: "Wishlist",
            copy: "Saved pieces persist on this browser until you clear them.",
            href: "/wishlist",
            cta: "Open wishlist",
          },
          {
            icon: PackageSearch,
            title: "Track an order",
            copy: "Have an order reference? Send it to the studio and we will confirm its status.",
            href: "/contact?subject=Order+status",
            cta: "Contact the studio",
          },
          {
            icon: ClipboardList,
            title: "Your bag",
            copy: "Finish a selection you started earlier on this device.",
            href: "/cart",
            cta: "View bag",
          },
          {
            icon: Mail,
            title: "Studio letter",
            copy: "New collections and studio notes, once a month at most.",
            href: "/#journal",
            cta: "Subscribe",
          },
        ].map((card) => (
          <div key={card.title} className="flex flex-col border p-5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <card.icon className="size-5 text-[var(--accent)]" strokeWidth={1.2} />
            <h2 className="mt-4 text-[0.82rem] font-semibold uppercase tracking-[0.12em]">{card.title}</h2>
            <p className="mt-2 flex-1 text-[0.78rem] leading-relaxed text-[var(--muted)]">{card.copy}</p>
            <Link href={card.href} className="link-line mt-4 text-[0.62rem] text-[var(--accent)]">
              {card.cta}
            </Link>
          </div>
        ))}
      </div>

      <div className="mt-10 flex items-start gap-3 border p-5" style={{ borderColor: "var(--line)" }}>
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" strokeWidth={1.4} />
        <p className="text-[0.78rem] leading-relaxed text-[var(--muted)]">
          We do not ask you to create a password for a feature that does not exist yet. When customer accounts are
          enabled on your deployment, sign-in, order history and saved addresses will appear here.
        </p>
      </div>
    </div>
  );
}
