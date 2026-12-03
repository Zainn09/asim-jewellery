import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin } from "lucide-react";
import { loadStore } from "@/lib/db";
import { ContactForm } from "@/components/site/contact-form";
import { InstagramGlyph } from "@/components/brand/icons";
import { Breadcrumbs, breadcrumbSchema } from "@/components/site/breadcrumbs";
import { absoluteUrl } from "@/lib/utils";
import { getI18n } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Contact the studio",
  description:
    "Write to Asim Jewellery Studio about a piece, a sizing question, servicing, bridal commissions or an existing order.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const { locale, t } = await getI18n();
  const { subject } = await searchParams;
  const store = await loadStore();
  const settings = Object.fromEntries(store.settings.map((setting) => [setting.key, setting.value]));
  const crumbs = [{ label: "Home", href: "/" }, { label: "Contact" }];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(crumbs, absoluteUrl("/"))) }}
      />

      <div className="shell py-12 sm:py-16">
        <Breadcrumbs items={crumbs} />
        <div className="mt-6 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p className="eyebrow mb-4 text-[var(--accent)]">{t("contact.title")}</p>
            <h1 className="display-xl max-w-[14ch]">{t("contact.title")}</h1>
            <p className="lede mt-4">
              {locale === "ar"
                ? "أسئلة عن قطعة أو مقاس أو موعد أو إصلاح — راسلي الاستوديو وسيرد عليك شخص يعمل على القطع نفسه."
                : "Questions about a piece, a size, a deadline or a repair — write to the studio and a person who works on the pieces will reply."}
            </p>

            <dl className="mt-9 space-y-5">
              <div className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" strokeWidth={1.3} />
                <div>
                  <dt className="text-[0.62rem] uppercase tracking-[0.16em] text-[var(--muted)]">Email</dt>
                  <dd className="mt-1 text-[0.88rem]">
                    <a href={`mailto:${settings["store.email"] ?? "studio@asimjewellery.com"}`} className="hover:text-[var(--accent)]">
                      {settings["store.email"] ?? "studio@asimjewellery.com"}
                    </a>
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" strokeWidth={1.3} />
                <div>
                  <dt className="text-[0.62rem] uppercase tracking-[0.16em] text-[var(--muted)]">Studio</dt>
                  <dd className="mt-1 text-[0.88rem] leading-relaxed">
                    By appointment
                    <br />
                    {settings["store.city"] ?? "Muscat"}, {settings["store.country"] ?? "Oman"}
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" strokeWidth={1.3} />
                <div>
                  <dt className="text-[0.62rem] uppercase tracking-[0.16em] text-[var(--muted)]">Reply time</dt>
                  <dd className="mt-1 text-[0.88rem]">Usually within one working day</dd>
                </div>
              </div>
              <div className="flex gap-3">
                <InstagramGlyph className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" />
                <div>
                  <dt className="text-[0.62rem] uppercase tracking-[0.16em] text-[var(--muted)]">Instagram</dt>
                  <dd className="mt-1 text-[0.88rem]">
                    <a
                      href={settings["store.instagram"] ?? "https://www.instagram.com/asimsilverjewellery"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[var(--accent)]"
                    >
                      @asimsilverjewellery
                    </a>
                  </dd>
                </div>
              </div>
            </dl>

            <div className="mt-9 border-t pt-6" style={{ borderColor: "var(--line)" }}>
              <p className="eyebrow mb-3">Quick answers</p>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                <Link href="/faqs" className="link-line text-[0.64rem] text-[var(--ink-soft)] hover:text-[var(--accent)]">
                  FAQs
                </Link>
                <Link href="/pages/shipping-and-returns" className="link-line text-[0.64rem] text-[var(--ink-soft)] hover:text-[var(--accent)]">
                  Shipping & returns
                </Link>
                <Link href="/pages/materials-and-care" className="link-line text-[0.64rem] text-[var(--ink-soft)] hover:text-[var(--accent)]">
                  Care guide
                </Link>
              </div>
            </div>
          </div>

          <div className="border p-6 sm:p-8" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <ContactForm defaultSubject={subject ? subject.replace(/\+/g, " ") : ""} />
          </div>
        </div>
      </div>
    </>
  );
}
