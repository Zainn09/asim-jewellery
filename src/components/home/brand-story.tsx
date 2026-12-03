"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { Reveal } from "@/components/brand/reveal";

export function BrandStory({ studioImage }: { studioImage?: string }) {
  const { locale, t } = useI18n();
  return (
    <section className="shell py-20 sm:py-28" aria-labelledby="story-heading">
      <div className="grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
        <Reveal className="order-2 lg:order-1">
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden" style={{ background: "var(--surface)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={studioImage ?? "/media/hero-model.webp"}
                alt="Close detail of a handcrafted silver chain worn at the collarbone"
                className="size-full object-cover"
                loading="lazy"
                width={820}
                height={1100}
              />
            </div>
            <div
              className="absolute -bottom-6 -right-4 hidden max-w-[220px] border p-5 sm:block"
              style={{ background: "var(--bg)", borderColor: "var(--line)" }}
            >
              <p className="font-[family-name:var(--font-display)] text-[2.6rem] leading-none text-[var(--accent)]">01</p>
              <p className="mt-2 text-[0.66rem] uppercase leading-relaxed tracking-[0.18em] text-[var(--muted)]">
                Piece of the year
                <br />
                Horizon Teardrop
              </p>
            </div>
          </div>
        </Reveal>

        <div className="order-1 lg:order-2">
          <Reveal>
            <p className="eyebrow mb-5 text-[var(--accent)]">
              {t("nav.story")} · {locale === "ar" ? "الخامات والحرفية" : "Craftsmanship & materials"}
            </p>
            <h2 id="story-heading" className="display-xl max-w-[17ch]">
              {t("section.story")}
            </h2>
          </Reveal>

          <Reveal delay={120} className="mt-7 space-y-5">
            <p className="lede">
              {locale === "ar"
                ? "بدأ استوديو عاصم للمجوهرات على طاولة عمل واحدة، بانشغال بكيفية تصرّف القطعة في اليد لا بكيفية ظهورها في الصورة. ولم يتغيّر ذلك. كل تصميم يُرسم ويُنحت بالشمع ويُصبّ بدفعات صغيرة، ثم يُنقّى يدوياً حتى يبدو المعدن كأنه نبت بهذا الشكل."
                : "Asim Jewellery Studio began at a single bench, with an interest in how a piece behaves in the hand rather than how it photographs. That has not changed. Each design is drawn, carved in wax and cast in small runs — then refined by hand until the metal looks like it grew that way."}
            </p>
            <p className="lede">
              {locale === "ar"
                ? "نعمل بالفضة الإسترلينية والذهب المطلي والأحجار المنتقاة يدوياً. التشطيبات مقصودة التغاير؛ يبقى الملمس حيث يُقرأ كمادة لا كعيب. لا شيء يُصنع بكميات، وكل قطعة يمكن صيانتها أو إعادة تلميعها أو تعديل مقاسها بعد سنوات من مغادرتها الاستوديو."
                : "We work in sterling silver, gold vermeil and hand-selected stones. Finishes are deliberately uneven; texture is left where it reads as material rather than as imperfection. Nothing is mass-produced, and everything can be serviced, repolished or re-sized years after it leaves the studio."}
            </p>
          </Reveal>

          <Reveal delay={200} className="mt-8 grid gap-px sm:grid-cols-3" style={{ background: "var(--line)" }}>
            {[
              ["Small-batch intent", "Made in runs of twenty or fewer, never mass-produced."],
              ["Hand-finished", "Every surface refined at the bench before it ships."],
              ["Kept for years", "Servicing, re-sizing and engraving after purchase."],
            ].map(([title, copy]) => (
              <div key={title} className="p-4" style={{ background: "var(--bg)" }}>
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em]">{title}</p>
                <p className="mt-2 text-[0.76rem] leading-relaxed text-[var(--muted)]">{copy}</p>
              </div>
            ))}
          </Reveal>

          <Reveal delay={280} className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link href="/pages/our-story" className="btn btn-solid group">
              Discover our story
              <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link href="/pages/craftsmanship" className="link-line text-[var(--ink-soft)] hover:text-[var(--accent)]">
              How a piece is made
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const SERVICES = [
  {
    title: "Secure payment", titleAr: "دفع آمن",
    copyAr: "يُرتَّب الدفع مباشرة مع الاستوديو — لا تُجمع بيانات البطاقات هنا إطلاقاً.", copy: "Checkout runs over an encrypted connection. Payment is arranged with the studio directly — no card details are ever collected or stored here.",
    href: "/pages/shipping-and-returns",
    link: "Payment & security",
    glyph: "lock",
  },
  {
    title: "Shipping", titleAr: "التوصيل",
    copyAr: "تُشحن القطع المتوفرة خلال يومَي عمل. توصيل مجاني فوق 20.000 ر.ع. داخل عُمان، وخليجياً بالترتيب.", copy: "In-stock pieces dispatch within 2 working days. Complimentary delivery above 20.000 OMR anywhere in Oman; the Gulf by arrangement.",
    href: "/pages/shipping-and-returns",
    link: "Delivery details",
    glyph: "truck",
  },
  {
    title: "Returns & exchanges", titleAr: "الإرجاع والاستبدال",
    copyAr: "يمكن إرجاع القطع غير المستعملة خلال ١٤ يوماً. القطع المنقوشة والمصنوعة حسب الطلب نهائية إلا إذا كانت معيبة.", copy: "Unworn pieces may be returned within 14 days. Engraved and made-to-order pieces are final sale unless faulty.",
    href: "/pages/shipping-and-returns",
    link: "Read the policy",
    glyph: "return",
  },
  {
    title: "Jewellery care", titleAr: "العناية بالمجوهرات",
    copyAr: "تأتي بطاقة العناية مع كل قطعة. إعادة التلميع وإصلاح الإغلاق وإعادة النظم متاحة في الاستوديو.", copy: "Care notes come with every piece. Repolishing, clasp repair and re-stringing are available at the bench.",
    href: "/pages/materials-and-care",
    link: "Care guide",
    glyph: "care",
  },
  {
    title: "Product assistance", titleAr: "مساعدة حول القطعة",
    copyAr: "غير متأكدة من المقاس أو طول السلسلة أو الحجر؟ راسلي الاستوديو وسيجيبك شخص يصنع القطع نفسه.", copy: "Unsure of a size, a chain length or a stone? Write to the studio and a person who makes the pieces will answer.",
    href: "/contact",
    link: "Ask the studio",
    glyph: "chat",
  },
  {
    title: "Personalised support", titleAr: "دعم مخصّص",
    copyAr: "النقش والأحرف الأولى والمقاسات الخاصة وطلبات العروس المستعجلة — كلها تُرتَّب مباشرة.", copy: "Engraving, initials, custom sizing and short-notice bridal requests can all be arranged directly.",
    href: "/collections/personalised",
    link: "Personalisation",
    glyph: "pen",
  },
];

export function ServiceStrip() {
  const { locale, t } = useI18n();
  return (
    <section className="border-y py-16 sm:py-20" style={{ borderColor: "var(--line)", background: "var(--bg-deep)" }} aria-labelledby="service-heading">
      <div className="shell">
        <Reveal className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow mb-3 text-[var(--accent)]">
              {locale === "ar" ? "شراء بثقة" : "Buying with confidence"}
            </p>
            <h2 id="service-heading" className="display-lg max-w-[22ch]">
              {locale === "ar"
                ? "كل ما تحتاجينه للقرار، وكل ما بعده."
                : "Everything you need to decide, and everything after."}
            </h2>
          </div>
          <Link href="/faqs" className="link-line self-start text-[var(--ink-soft)] hover:text-[var(--accent)] sm:self-auto">
            {locale === "ar" ? "كل الأسئلة" : "All FAQs"}
          </Link>
        </Reveal>

        <div className="grid gap-px sm:grid-cols-2 lg:grid-cols-3" style={{ background: "var(--line)" }}>
          {SERVICES.map((service) => (
            <div key={service.title} className="group flex flex-col p-5" style={{ background: "var(--bg)" }}>
              <ServiceGlyph kind={service.glyph} />
              <h3 className="mt-4 text-[0.8rem] font-semibold uppercase tracking-[0.12em]">
                {locale === "ar" && service.titleAr ? service.titleAr : service.title}
              </h3>
              <p className="mt-2 flex-1 text-[0.78rem] leading-relaxed text-[var(--muted)]">
                {locale === "ar" && service.copyAr ? service.copyAr : service.copy}
              </p>
              <Link href={service.href} className="mt-4 inline-flex items-center gap-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
                {service.link}
                <ArrowUpRight className="size-3 rtl:-scale-x-100" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ServiceGlyph({ kind }: { kind: string }) {
  const common = { strokeWidth: 1.1, className: "size-5 text-[var(--accent)]", fill: "none", stroke: "currentColor" } as const;
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...common}>
      {kind === "lock" && (
        <>
          <rect x="4.5" y="10.5" width="15" height="9" rx="1.5" />
          <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
          <circle cx="12" cy="15" r="1.1" fill="currentColor" stroke="none" />
        </>
      )}
      {kind === "truck" && (
        <>
          <path d="M2.5 7.5h11v9h-11z" />
          <path d="M13.5 10.5h4l3 3v3h-7z" />
          <circle cx="6.5" cy="18" r="1.6" />
          <circle cx="17" cy="18" r="1.6" />
        </>
      )}
      {kind === "return" && (
        <>
          <path d="M4 10a8 8 0 1 1 2.3 5.3" />
          <path d="M4 4.5V10h5.5" />
        </>
      )}
      {kind === "care" && (
        <>
          <path d="M12 20s-7-4.2-7-9a4 4 0 0 1 7-2.5A4 4 0 0 1 19 11c0 4.8-7 9-7 9Z" />
        </>
      )}
      {kind === "chat" && (
        <>
          <path d="M4 5.5h16v11H12l-4.5 3v-3H4z" />
          <path d="M8 10h8M8 12.8h5" />
        </>
      )}
      {kind === "pen" && (
        <>
          <path d="M15.5 4.5 19.5 8.5 9 19H5v-4z" />
          <path d="M13.5 6.5l4 4" />
        </>
      )}
    </svg>
  );
}
