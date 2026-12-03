import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardList, Heart, LogOut, MapPin, PackageSearch, UserRound } from "lucide-react";
import { getCustomer } from "@/lib/auth";
import { loadStore } from "@/lib/db";
import { getI18n } from "@/lib/i18n/server";
import { logoutCustomer } from "@/lib/customer/actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your account",
  description: "Sign in to follow your orders, keep addresses and see the pieces you have saved.",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const { price: money, t, locale } = await getI18n();
  const customer = await getCustomer();

  if (!customer) {
    // Signed out: offer the real entry points rather than pretending a dashboard exists.
    return (
      <div className="shell py-12 sm:py-16">
        <div className="max-w-[46rem]">
          <p className="eyebrow mb-3 text-[var(--accent)]">{t("account.title")}</p>
          <h1 className="display-xl">
            Keep track of the pieces
            <span className="italic-accent text-[var(--accent)]"> you love.</span>
          </h1>
          <p className="lede mt-4">
            An account keeps your order history and delivery addresses in one place. Your bag and wishlist stay on
            this device either way.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/account/sign-in" className="btn btn-solid">
              Sign in
            </Link>
            <Link href="/account/register" className="btn btn-ghost">
              Create an account
            </Link>
          </div>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
              copy: "Have an order reference? Sign in, or send it to the studio and we will confirm its status.",
              href: "/contact?subject=Order+status",
              cta: "Contact the studio",
            },
            {
              icon: ClipboardList,
              title: "Order history",
              copy: "Every order placed with your email appears the moment you sign in.",
              href: "/account/orders",
              cta: "View orders",
            },
            {
              icon: MapPin,
              title: "Delivery addresses",
              copy: "Keep the addresses you order to most often ready for checkout.",
              href: "/account/addresses",
              cta: "Manage addresses",
            },
          ].map(({ icon: Icon, title, copy, href, cta }) => (
            <div key={title} className="flex flex-col border p-6" style={{ borderColor: "var(--line)" }}>
              <Icon className="size-5 text-[var(--accent)]" strokeWidth={1.3} />
              <h2 className="mt-4 font-[family-name:var(--font-display)] text-[1.15rem] leading-tight">{title}</h2>
              <p className="mt-2 flex-1 text-[0.78rem] leading-relaxed text-[var(--muted)]">{copy}</p>
              <Link href={href} className="link-line mt-4 text-[0.68rem] uppercase tracking-[0.16em] text-[var(--accent)]">
                {cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const store = await loadStore();
  const orders = store.orders
    .filter((order) => order.email === customer.email)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const spend = orders.filter((order) => order.status !== "CANCELLED").reduce((sum, order) => sum + order.total, 0);
  const latest = orders[0];

  return (
    <div className="shell py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow mb-3 text-[var(--accent)]">Your account</p>
          <h1 className="display-xl">
            Hello, <span className="italic-accent text-[var(--accent)]">{customer.name.split(" ")[0]}.</span>
          </h1>
          <p className="mt-3 text-[0.82rem] text-[var(--muted)]">{customer.email}</p>
        </div>
        <form action={logoutCustomer}>
          <button type="submit" className="btn btn-ghost btn-sm">
            <LogOut className="size-3.5" strokeWidth={1.5} />
            Sign out
          </button>
        </form>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          { label: locale === "ar" ? "الطلبات" : "Orders placed", value: String(orders.length) },
          { label: locale === "ar" ? "الإجمالي حتى الآن" : "Total to date", value: orders.length ? money(spend) : "—" },
          { label: locale === "ar" ? "العناوين المحفوظة" : "Saved addresses", value: String(customer.addresses.length) },
        ].map((stat) => (
          <div key={stat.label} className="border p-5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <p className="text-[0.64rem] uppercase tracking-[0.18em] text-[var(--muted)]">{stat.label}</p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-[1.6rem] leading-none">{stat.value}</p>
          </div>
        ))}
      </div>

      {latest && (
        <section className="mt-10 border" style={{ borderColor: "var(--line)" }}>
          <header
            className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5"
            style={{ borderColor: "var(--line)" }}
          >
            <h2 className="text-[0.7rem] uppercase tracking-[0.18em] text-[var(--muted)]">Most recent order</h2>
            <Link href="/account/orders" className="link-line text-[0.68rem] uppercase tracking-[0.16em] text-[var(--accent)]">
              All orders
            </Link>
          </header>
          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="font-[family-name:var(--font-display)] text-[1.15rem]">{latest.reference}</p>
              <p className="mt-0.5 text-[0.72rem] text-[var(--muted)]">
                {new Date(latest.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} ·{" "}
                {latest.items.length} {latest.items.length === 1 ? "piece" : "pieces"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[0.95rem] font-semibold">{money(latest.total)}</p>
              <p className="mt-0.5 text-[0.68rem] uppercase tracking-[0.14em] text-[var(--accent)]">
                {latest.status.charAt(0) + latest.status.slice(1).toLowerCase()}
              </p>
            </div>
          </div>
        </section>
      )}

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: PackageSearch,
            title: "Orders",
            copy: orders.length ? `You have ${orders.length} order${orders.length === 1 ? "" : "s"} on record.` : "No orders on record yet.",
            href: "/account/orders",
            cta: "View orders",
          },
          {
            icon: MapPin,
            title: "Addresses",
            copy: customer.addresses.length
              ? `${customer.addresses.length} address${customer.addresses.length === 1 ? "" : "es"} saved.`
              : "Add a delivery address for faster checkout.",
            href: "/account/addresses",
            cta: "Manage addresses",
          },
          {
            icon: Heart,
            title: "Wishlist",
            copy: "Saved pieces live on this device until you clear them.",
            href: "/wishlist",
            cta: "Open wishlist",
          },
          {
            icon: UserRound,
            title: "Need a hand?",
            copy: "The studio answers sizing, care and repair questions directly.",
            href: "/contact",
            cta: "Contact us",
          },
        ].map(({ icon: Icon, title, copy, href, cta }) => (
          <div key={title} className="flex flex-col border p-6" style={{ borderColor: "var(--line)" }}>
            <Icon className="size-5 text-[var(--accent)]" strokeWidth={1.3} />
            <h2 className="mt-4 font-[family-name:var(--font-display)] text-[1.15rem] leading-tight">{title}</h2>
            <p className="mt-2 flex-1 text-[0.78rem] leading-relaxed text-[var(--muted)]">{copy}</p>
            <Link href={href} className="link-line mt-4 text-[0.68rem] uppercase tracking-[0.16em] text-[var(--accent)]">
              {cta}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
