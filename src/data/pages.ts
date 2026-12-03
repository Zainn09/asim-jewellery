/**
 * Editorial page content. Editable here (and mirrored into the store console
 * once the content editor ships). Copy is written to be true of the studio's
 * stated way of working; anything unverified is deliberately omitted.
 */

export interface PageSection {
  eyebrow?: string;
  title: string;
  body: string[];
  image?: string;
  imageAlt?: string;
  quote?: string;
}

export interface EditorialPage {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  headline: string;
  intro: string;
  heroImage?: string;
  heroAlt?: string;
  sections: PageSection[];
  cta?: { label: string; href: string };
}

export const EDITORIAL_PAGES: EditorialPage[] = [
  {
    slug: "our-story",
    title: "Our Story",
    seoTitle: "Our story — a Muscat jewellery studio",
    seoDescription:
      "Asim Jewellery Studio works in sterling silver, gold vermeil and hand-set stones, making pieces in small runs from a bench in Muscat.",
    eyebrow: "The House",
    headline: "A studio built around the hand, not the machine.",
    intro:
      "Asim Jewellery Studio began with a simple interest: how a piece behaves in the hand, on the wrist, against the skin. Everything since has been an attempt to keep that question at the centre of the work.",
    heroImage: "/media/hero-model.webp",
    heroAlt: "A fine silver chain with a teardrop pendant worn at the collarbone",
    sections: [
      {
        eyebrow: "The beginning",
        title: "One bench, one idea",
        body: [
          "The studio started with a modest set of hand tools and a preference for pieces that look found rather than manufactured. The first designs were cast from wax carved at the bench — a method still used today because it keeps the mark of the hand in the finished object.",
          "Muscat has a long tradition of gold and silver work, and the wider Gulf trade in it. Working within that means access to skilled setters and casters, and also a responsibility: to make work that is worth the craft it takes to produce.",
        ],
      },
      {
        eyebrow: "The approach",
        title: "Small runs, deliberately",
        body: [
          "Nothing is made in the thousands. A run is usually twenty pieces or fewer, sometimes one. This keeps the finishing honest: every surface passes through the same hands before it is packed, and each piece can be corrected if it is not right.",
          "It also means the catalogue is small and changes slowly. What you see is what the studio can currently make well.",
        ],
        quote: "A piece should be able to be repaired, re-sized and worn for years. That is the only definition of quality we trust.",
      },
      {
        eyebrow: "The care",
        title: "Made to be kept",
        body: [
          "Pieces are finished with a surface that will age — silver will soften, oxidise slightly, and remember where it has been worn. We consider this part of the material rather than a defect.",
          "Servicing, repolishing, clasp repair and re-sizing are offered after purchase. If a piece comes back to the bench, it leaves the same way it arrived: by hand.",
        ],
      },
    ],
    cta: { label: "Explore the collections", href: "/collections" },
  },
  {
    slug: "craftsmanship",
    title: "Our Craftsmanship",
    seoTitle: "Craftsmanship — how an Asim piece is made",
    seoDescription:
      "From wax carving to hand finishing: the process behind Asim Jewellery Studio pieces, and where the hand still matters.",
    eyebrow: "Craftsmanship",
    headline: "From a drawing to an object you can hold.",
    intro:
      "Every piece follows the same route: drawn, carved, cast, refined, finished. The variations between pieces — a softer curve, a heavier hammer mark — are not errors. They are the record of the making.",
    heroImage: "/media/product-bracelet.jpg",
    heroAlt: "A hammered silver cuff showing the marks of the hand that made it",
    sections: [
      {
        eyebrow: "01 — Drawing",
        title: "The idea is tested on paper first",
        body: [
          "Designs begin as pencil studies at the bench, tested against four questions: how does it sit, how does it move, how does it look at arm’s length, and how will it wear in ten years.",
          "Very few drawings survive this stage. The ones that do are taken to wax.",
        ],
      },
      {
        eyebrow: "02 — Carving & casting",
        title: "Wax is the first honest version",
        body: [
          "The design is carved in wax — sometimes built up, sometimes cut away — until the proportions feel correct in the hand. Wax casts are made in small batches, a direct record of that carving.",
          "Casting is only the middle of the process. What comes out of the mould is rough, and the real work starts after it cools.",
        ],
      },
      {
        eyebrow: "03 — Finishing",
        title: "Where the character is decided",
        body: [
          "Files, abrasive papers and polishing compounds refine every surface. Edges are softened deliberately rather than buffed until uniform. Hammer texture is applied in one continuous session so the marks travel naturally around the form.",
          "This is also where stones are set and where the piece is finally weighed, measured and checked against the original drawing.",
        ],
      },
      {
        eyebrow: "04 — The last check",
        title: "Nothing leaves without being worn",
        body: [
          "Before packing, each piece is worn briefly at the studio bench — fastened, adjusted, checked for comfort and balance. Clasps are tested twice.",
          "It is a slow process, and the reason the catalogue is small.",
        ],
      },
    ],
    cta: { label: "See the atelier", href: "/#atelier" },
  },
  {
    slug: "materials-and-care",
    title: "Materials & Care",
    seoTitle: "Materials & jewellery care",
    seoDescription:
      "What Asim Jewellery Studio works in — sterling silver, gold vermeil and hand-set stones — and how to care for each.",
    eyebrow: "Materials & Care",
    headline: "Materials that can be kept, and cared for.",
    intro:
      "We list every material on the product page, and we avoid claims we cannot verify. Here is what the studio works in, and how to keep each one looking as it should.",
    sections: [
      {
        eyebrow: "Materials",
        title: "What we work in",
        body: [
          "The primary metal is sterling silver. Some pieces are finished in gold vermeil — a layer of gold over sterling silver — and are described as vermeil rather than solid gold.",
          "Stones are listed by name on each product page: freshwater pearl, moonstone, black onyx, smoky quartz and others as they are introduced. Natural stones vary in colour and pattern; the photographs show the character of the material, not a promise of an identical stone.",
        ],
      },
      {
        eyebrow: "Silver",
        title: "Caring for sterling silver",
        body: [
          "Silver tarnishes in air, wool and some cosmetics. A dry, soft cloth removes most surface tarnish. Avoid abrasive polishes, which remove silver along with the tarnish.",
          "Wear pieces often — the oils in skin slow tarnish — and store them dry, in the pouch or box they arrived in.",
        ],
      },
      {
        eyebrow: "Vermeil",
        title: "Caring for gold vermeil",
        body: [
          "Vermeil wears with friction. Remove rings and bracelets before heavy work, and store vermeil separately from harder pieces so the gold layer is not scratched.",
          "Do not use ultrasonic cleaners or abrasive compounds on vermeil.",
        ],
      },
      {
        eyebrow: "Stones",
        title: "Caring for stones",
        body: [
          "Pearls and moonstone are relatively soft and should be kept away from perfume, hairspray and hard surfaces. Clean them with a barely damp cloth and dry immediately.",
          "Onyx and quartz are more durable but can chip. Avoid knocks against hard edges, and store each piece separately.",
        ],
      },
      {
        eyebrow: "Service",
        title: "When to send a piece back",
        body: [
          "If a clasp feels loose, a stone moves in its setting, or an engraving has worn, stop wearing the piece and contact the studio. Repolishing, re-stringing and repair are all possible at the bench.",
          "Most servicing is completed in a few days. Get in touch with a photograph of the piece and a short description.",
        ],
      },
    ],
    cta: { label: "Contact the studio", href: "/contact" },
  },
  {
    slug: "shipping-and-returns",
    title: "Shipping & Returns",
    seoTitle: "Shipping, delivery and returns",
    seoDescription:
      "Dispatch times, delivery within Oman, Gulf and international arrangements, and the studio's returns and exchanges policy.",
    eyebrow: "Client Care",
    headline: "How your order reaches you, and what happens if something is not right.",
    intro:
      "Dispatch times depend on whether a piece is in stock or made to order. Every order is confirmed by hand before a piece leaves the studio.",
    sections: [
      {
        eyebrow: "Dispatch",
        title: "Dispatch times",
        body: [
          "In-stock pieces are dispatched within 2 working days.",
          "Made-to-order, engraved and personalised pieces need 7–10 working days at the bench before dispatch, because they are begun after the order is confirmed.",
        ],
      },
      {
        eyebrow: "Delivery",
        title: "Delivery within Oman",
        body: [
          "Standard delivery is 1–3 working days after dispatch within Oman, and is complimentary on orders above 20.000 OMR. Below that, a flat delivery charge of 0.500 OMR applies.",
          "Every piece is packed in a studio box with a care card and a cotton pouch.",
        ],
      },
      {
        eyebrow: "International",
        title: "International orders",
        body: [
          "We ship internationally by arrangement. Write to the studio with the destination address and we will confirm courier options and any duties payable on arrival.",
          "Duties and taxes charged on import are the responsibility of the recipient.",
        ],
      },
      {
        eyebrow: "Returns",
        title: "Returns & exchanges",
        body: [
          "Unworn pieces in their original packaging may be returned within 14 days of delivery for a credit or exchange. Contact the studio first so we can expect the parcel.",
          "Engraved, personalised and made-to-order pieces are final sale unless they are faulty. If something arrives damaged, send a photograph within 48 hours and we will resolve it.",
        ],
      },
      {
        eyebrow: "Payment",
        title: "Payment & security",
        body: [
          "Orders are paid cash on delivery, or by studio invoice with bank transfer details sent after confirmation. Payment card details are never entered into this storefront.",
          "This site runs over an encrypted connection. If card payment is enabled on a deployment, the customer is redirected to the payment provider rather than entering details here.",
        ],
      },
    ],
    cta: { label: "View the FAQs", href: "/faqs" },
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    seoTitle: "Privacy policy",
    seoDescription: "What Asim Jewellery Studio collects, why, and how to have it removed.",
    eyebrow: "Legal",
    headline: "Privacy policy",
    intro:
      "This policy explains what the storefront stores when you browse or order, and how to have it removed. Last updated December 2026.",
    sections: [
      {
        title: "What we collect",
        body: [
          "Order details: the name, email, phone number and delivery address you provide at checkout, together with the items ordered. These are needed to fulfil and support your order.",
          "Newsletter subscriptions: your email address, and the page you subscribed from.",
          "Enquiries: the contents of any message you send through the contact form.",
        ],
      },
      {
        title: "What is stored in your browser",
        body: [
          "Your shopping bag, wishlist and theme preference are stored in your browser’s local storage. They are not sent to the studio until you place an order, and clearing your browser data removes them.",
        ],
      },
      {
        title: "What we do not do",
        body: [
          "We do not store payment card details — none are collected on this site. We do not sell customer data, and we do not run advertising trackers on this storefront.",
        ],
      },
      {
        title: "Removing your data",
        body: [
          "Write to the studio at any time to request a copy of the information held about you, or to have it deleted. Requests are actioned within 30 days.",
          "Newsletter emails contain an unsubscribe link in every message.",
        ],
      },
    ],
    cta: { label: "Contact the studio", href: "/contact" },
  },
  {
    slug: "terms",
    title: "Terms & Conditions",
    seoTitle: "Terms & conditions",
    seoDescription: "The terms that apply when you order from Asim Jewellery Studio.",
    eyebrow: "Legal",
    headline: "Terms & conditions",
    intro: "These terms apply to orders placed through this storefront. Last updated December 2026.",
    sections: [
      {
        title: "Orders and acceptance",
        body: [
          "Placing an order creates a request. The studio confirms each order by hand before dispatch, and may decline an order where a piece is unavailable or has been mispriced.",
          "Order references are issued at the time of ordering and should be quoted in any correspondence.",
        ],
      },
      {
        title: "Pricing",
        body: [
          "Prices are shown in Omani rials and include applicable tax. Delivery is added at checkout according to the published thresholds.",
          "Because pieces are made in small runs, prices and availability may change without notice. The price shown at checkout is the price that applies to your order.",
        ],
      },
      {
        title: "Product representation",
        body: [
          "Natural materials vary. Stones and metal finishes will differ slightly between pieces and from the photographs shown. Descriptions of materials are made in good faith and reflect what the studio knows about each piece.",
          "Where a piece is handmade, small irregularities in surface and proportion are part of the work and are not considered faults.",
        ],
      },
      {
        title: "Intellectual property",
        body: [
          "The designs, photography, writing and brand marks on this site belong to Asim Jewellery Studio and may not be reproduced without written permission.",
        ],
      },
      {
        title: "Governing law",
        body: ["These terms are governed by the laws of the Sultanate of Oman."],
      },
    ],
    cta: { label: "Shipping & returns", href: "/pages/shipping-and-returns" },
  },
];

export function findPage(slug: string) {
  return EDITORIAL_PAGES.find((page) => page.slug === slug);
}
