import type { Metadata } from "next";
import Link from "next/link";
import { loadStore } from "@/lib/db";
import { Breadcrumbs, breadcrumbSchema } from "@/components/site/breadcrumbs";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description:
    "Delivery times, made-to-order pieces, jewellery care, servicing and the returns policy at Asim Jewellery Studio.",
  alternates: { canonical: "/faqs" },
};

export default async function FaqPage() {
  const store = await loadStore();
  const groups = [...new Set(store.faqs.map((faq) => faq.group))];
  const crumbs = [{ label: "Home", href: "/" }, { label: "FAQs" }];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: store.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(crumbs, absoluteUrl("/"))) }}
      />

      <div className="shell py-12 sm:py-16">
        <Breadcrumbs items={crumbs} />
        <div className="mt-6 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <p className="eyebrow mb-4 text-[var(--accent)]">Client care</p>
            <h1 className="display-xl max-w-[16ch]">Questions, answered plainly.</h1>
            <p className="lede mt-4">
              If the answer you need is not here, write to the studio — a person who works on the pieces will reply.
            </p>
            <Link href="/contact" className="btn btn-ghost mt-7">
              Contact the studio
            </Link>
          </div>

          <div className="space-y-10">
            {groups.map((group) => (
              <section key={group} aria-labelledby={`faq-${group}`}>
                <h2 id={`faq-${group}`} className="display-md mb-4">
                  {group}
                </h2>
                <div className="divide-y border-y" style={{ borderColor: "var(--line)" }}>
                  {store.faqs
                    .filter((faq) => faq.group === group)
                    .sort((a, b) => a.position - b.position)
                    .map((faq) => (
                      <details key={faq.id} className="group py-4">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[0.9rem] font-medium">
                          {faq.question}
                          <span className="text-[var(--accent)] transition-transform duration-300 group-open:rotate-45" aria-hidden>
                            +
                          </span>
                        </summary>
                        <p className="mt-3 max-w-[62ch] text-[0.88rem] leading-relaxed text-[var(--muted)]">{faq.answer}</p>
                      </details>
                    ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
