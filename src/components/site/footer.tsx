"use client";

import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { InstagramGlyph } from "@/components/brand/icons";
import { Monogram } from "@/components/brand/marks";
import { FOOTER_NAV, SOCIAL_LINKS, navLabel } from "@/data/navigation";
import { NewsletterForm } from "@/components/site/newsletter-form";
import { useI18n } from "@/lib/i18n/provider";

export function Footer({ instagram, email }: { instagram?: string; email?: string }) {
  const { locale, t } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden" style={{ background: "var(--bg-deep)", borderTop: "1px solid var(--line)" }}>
      {/* closing headline */}
      <div className="shell pb-4 pt-16 sm:pt-20">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div>
            <p className="eyebrow mb-5 text-[var(--accent)]">
              {locale === "ar" ? "الاستوديو" : "The Studio"}
            </p>
            <h2 className="display-xl max-w-[16ch]">
              {locale === "ar" ? (
                <>
                  قطع لا تخضع للزمن.
                  <span className="italic-accent block text-[var(--accent)]">ولحظات تُعنى بها.</span>
                </>
              ) : (
                <>
                  Timeless pieces.
                  <span className="italic-accent block text-[var(--accent)]">Meaningful moments.</span>
                </>
              )}
            </h2>
            <p className="lede mt-5">
              {locale === "ar"
                ? "استوديو في مسقط يعمل بالفضة والذهب المطلي والأحجار المرصوفة يدوياً. كل قطعة تُصنع بدفعات صغيرة، وتُنجز يدوياً، وتُرسل مع بطاقة عناية في علبة الاستوديو الخاصة."
                : "A Muscat studio working in silver, gold vermeil and hand-set stones. Every piece is made in small runs, finished by hand, and sent out with a care card in the studio’s own box."}
            </p>
          </div>
          <div className="lg:pl-10">
            <NewsletterForm source="footer" variant="footer" />
          </div>
        </div>
      </div>

      <div className="shell mt-12">
        <div className="hairline" />
      </div>

      {/* link columns */}
      <div className="shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {FOOTER_NAV.map((group) => (
          <nav
            key={group.title}
            aria-label={locale === "ar" && group.titleAr ? group.titleAr : group.title}
          >
            <h3 className="eyebrow mb-4">
              {locale === "ar" && group.titleAr ? group.titleAr : group.title}
            </h3>
            <ul className="space-y-2.5">
              {group.links.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex text-[0.82rem] text-[var(--ink-soft)] transition-colors hover:text-[var(--accent)]"
                  >
                    <span className="relative">
                      {navLabel(link, locale)}
                      <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-300 group-hover:scale-x-100" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <h3 className="eyebrow mb-4">{locale === "ar" ? "الزيارة والمراسلة" : "Visit & write"}</h3>
          <address className="not-italic text-[0.82rem] leading-relaxed text-[var(--ink-soft)]">
            <p>{locale === "ar" ? "بموعد مسبق" : "By appointment"}</p>
            <p>{locale === "ar" ? "مسقط" : "Muscat"}</p>
            <p>{locale === "ar" ? "سلطنة عُمان" : "Sultanate of Oman"}</p>
          </address>
          {email && (
            <a href={`mailto:${email}`} className="mt-3 inline-block text-[0.82rem] text-[var(--ink-soft)] hover:text-[var(--accent)]">
              {email}
            </a>
          )}
          <div className="mt-5 flex items-center gap-2">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={instagram || social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${social.label} — opens in a new tab`}
                className="grid size-9 place-items-center border transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                style={{ borderColor: "var(--line-strong)" }}
              >
                <InstagramGlyph className="size-4" />
              </a>
            ))}
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="grid size-9 place-items-center border transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              style={{ borderColor: "var(--line-strong)" }}
              aria-label={t("footer.backToTop")}
            >
              <ArrowUp className="size-4" strokeWidth={1.3} />
            </button>
          </div>
        </div>
      </div>

      {/* oversized wordmark */}
      <div className="relative select-none px-4 pb-6 pt-2" aria-hidden>
        <svg viewBox="0 0 1000 210" className="w-full" fill="none">
          <text
            x="500"
            y="176"
            textAnchor="middle"
            fill="none"
            stroke="var(--line-strong)"
            strokeWidth="0.6"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "232px",
              letterSpacing: "26px",
              fontWeight: 300,
            }}
          >
            ASIM
          </text>
        </svg>
      </div>

      <div className="shell flex flex-col gap-3 border-t pb-8 pt-5 text-[0.68rem] text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "var(--line)" }}>
        <div className="flex items-center gap-3">
          <Monogram className="size-5 text-[var(--accent)]" framed={false} title="Asim Jewellery Studio" />
          <p>
            © {year} Asim Jewellery Studio. {t("footer.rights")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/pages/privacy-policy" className="hover:text-[var(--ink)]">
            {locale === "ar" ? "الخصوصية" : "Privacy"}
          </Link>
          <Link href="/pages/terms" className="hover:text-[var(--ink)]">
            {locale === "ar" ? "الشروط" : "Terms"}
          </Link>
          <Link href="/pages/shipping-and-returns" className="hover:text-[var(--ink)]">
            {locale === "ar" ? "الشحن والإرجاع" : "Shipping & returns"}
          </Link>
          <span aria-hidden className="hidden sm:inline">·</span>
          <span>{locale === "ar" ? "صُنع في مسقط" : "Made in Muscat"}</span>
        </div>
      </div>
    </footer>
  );
}
