/** Generates src/data/seed-store.json — the launch catalogue. */
import bcrypt from "bcryptjs";
import { writeFileSync, mkdirSync } from "node:fs";

const now = new Date("2026-11-20T09:00:00.000Z");
const iso = (d) => new Date(d).toISOString();
const daysAgo = (n) => iso(new Date(now.getTime() - n * 864e5));

const cat = (slug, name, tagline, icon, position, featured = true) => ({
  id: `cat_${slug}`, slug, name, tagline, icon, position, featured,
  description: null, image: null,
});

const categories = [
  cat("rings", "Rings", "Quiet gestures, held in silver", "circle-dot", 1),
  cat("necklaces", "Necklaces", "The line closest to the heart", "link", 2),
  cat("earrings", "Earrings", "Light, movement and pause", "gem", 3),
  cat("bracelets", "Bracelets", "Weight you learn to love", "circle", 4),
  cat("bangles", "Bangles", "Worn in layers, kept for years", "circle-ellipsis", 5),
  cat("pendants", "Pendants", "Small objects of meaning", "diamond", 6),
  cat("sets", "Jewellery Sets", "Considered together", "layers", 7),
  cat("statement", "Statement Jewellery", "For the rooms that remember", "sparkles", 8),
];

// Arabic label and tagline per collection slug, so the generator emits the
// same bilingual catalogue the storefront reads.
const COLLECTION_AR = {
  signature: ["مجموعة التوقيع", "الدار في أنقى صورها"],
  "everyday-elegance": ["أناقة كل يوم", "قطع لا تنتظر مناسبة"],
  bridal: ["مجموعة العروس", "ليوم يبدأ كل شيء"],
  gemstone: ["مجموعة الأحجار الكريمة", "لون وقطع ونار هادئة"],
  personalised: ["مجوهرات مخصّصة", "كلماتك، أحرفك الأولى، معناك"],
  "limited-edition": ["إصدار محدود", "دفعات صغيرة، لا تتكرر"],
};

const collection = (slug, name, tagline, palette, position, featured, editorial, description) => {
  const [nameAr, taglineAr] = COLLECTION_AR[slug] ?? [];
  return {
    id: `col_${slug}`, slug, name, nameAr, tagline, taglineAr, palette, position, featured, editorial,
    description, image: null, heroImage: null,
  };
};

const collections = [
  collection("signature", "Signature Collection", "The house in its purest form", "brand", 1, true, true,
    "The pieces that define the studio — sculptural silver forms, restrained detailing, and a finish that feels handmade because it is."),
  collection("everyday-elegance", "Everyday Elegance", "Pieces that never ask for occasion", "brand", 2, true, false,
    "Fine chains, small studs and stackable bands designed to be worn without a second thought, and kept on."),
  collection("bridal", "Bridal Collection", "For the day that begins everything", "burgundy", 3, true, true,
    "Understated bridal silver for the modern bride — heirloom intent, contemporary weight, and pieces made to be worn long after the day."),
  collection("gemstone", "Gemstone Collection", "Colour, cut, and quiet fire", "emerald", 4, true, false,
    "Hand-set stones chosen for their particular character — smoky quartz, green onyx and moonstone, each set in a silver frame."),
  collection("personalised", "Personalised Jewellery", "Your words, your initials, your meaning", "burgundy", 5, true, false,
    "Engraved pendants, initial charms and made-to-order pieces created around a name, a date or a phrase you keep returning to."),
  collection("limited-edition", "Limited Edition", "Small runs, never repeated", "emerald", 6, true, true,
    "Numbered pieces made in runs of twenty or fewer. When a run closes, the design is retired."),
];

const p = (o) => ({
  id: `prd_${o.slug}`,
  subtitle: null, story: null, comparePrice: null, badge: null,
  status: "PUBLISHED", featured: false, isNew: false, bestSeller: false,
  salesCount: 0, stock: 4, position: 1, variants: [], images: [], sku: o.sku ?? null,
  ...o,
  images: (o.images ?? []).map((img, i) => ({ id: `${o.slug}-img-${i}`, alt: img.alt ?? o.name, url: img.url, position: i })),
  variants: (o.variants ?? []).map((v, i) => ({ id: `${o.slug}-var-${i}`, price: null, stock: 4, ...v })),
  createdAt: o.createdAt ?? daysAgo(o.age ?? 20),
  updatedAt: now.toISOString(),
});

const ring = { url: "/media/product-ring-840.webp", alt: "Handmade silver ring with a single freshwater pearl, shot on stone" };

const products = [
  p({
    slug: "tide-ring", name: "Tide Ring", categoryId: "cat_rings", collectionId: "col_signature",
    price: 13500, sku: "AJS-RG-101", material: "Sterling Silver", gemstone: "Freshwater Pearl",
    colour: "Silver / Ivory", occasion: "everyday", dimensions: "Band 4 mm, tapering to 7 mm",
    weight: "4.8 g", featured: true, bestSeller: true, isNew: true, salesCount: 132, position: 1, age: 6,
    badge: "Bestseller", stock: 7,
    subtitle: "Pearl, held like a drop of water",
    description: "A single freshwater pearl cradled in an organic silver cup — a ring that looks found rather than made, then quietly proves otherwise.",
    story: "The band is carved in wax, cast once, then refined by hand so the surface keeps the softness of the original gesture.",
    care: "Remove before swimming or exercise. Polish gently with the studio cloth to restore lustre.",
    images: [ring, { url: "/media/product-ring-560.webp", alt: "Tide Ring — detail of the pearl setting" }],
    variants: [
      { name: "Size 12", group: "Size" }, { name: "Size 14", group: "Size" },
      { name: "Size 16", group: "Size" }, { name: "Size 18", group: "Size" },
    ],
  }),
  p({
    slug: "horizon-teardrop-necklace", name: "Horizon Teardrop Necklace", categoryId: "cat_necklaces",
    collectionId: "col_everyday-elegance", price: 9500, comparePrice: 11500, sku: "AJS-NK-214",
    material: "Sterling Silver", gemstone: null, colour: "Silver", occasion: "everyday",
    dimensions: "Chain 44 cm with 3 cm extender; pendant 8 mm", weight: "2.6 g",
    featured: true, isNew: true, bestSeller: true, salesCount: 214, position: 2, age: 3,
    subtitle: "A single silver drop on a fine chain",
    description: "The most-worn piece in the studio: a polished teardrop on a whisper-fine chain that catches light without asking for it.",
    care: "Store in the supplied pouch. Avoid perfume directly on the pendant.",
    images: [{ url: "/media/product-necklace.jpg", alt: "Fine silver chain with teardrop pendant on ivory linen" },
             { url: "/media/product-necklace.jpg", alt: "Teardrop pendant detail" }],
    variants: [{ name: '16" / 41 cm', group: "Length" }, { name: '18" / 46 cm', group: "Length" }, { name: '20" / 51 cm', group: "Length" }],
  }),
  p({
    slug: "meridian-hammered-hoops", name: "Meridian Hammered Hoops", categoryId: "cat_earrings",
    collectionId: "col_signature", price: 8000, sku: "AJS-ER-318",
    material: "Sterling Silver", colour: "Silver", occasion: "everyday",
    dimensions: "Drop 32 mm; hoop 18 mm", weight: "3.1 g (pair)",
    featured: false, bestSeller: true, salesCount: 187, position: 3, age: 40,
    subtitle: "Hammered silver, catching every turn of the head",
    description: "Each drop is hammered by hand, so no two pairs carry light in quite the same way.",
    care: "The hammered surface is intentionally irregular; avoid over-polishing.",
    images: [{ url: "/media/product-earrings.jpg", alt: "Pair of hammered silver drop earrings on travertine" }],
  }),
  p({
    slug: "kiln-cuff", name: "Kiln Cuff", categoryId: "cat_bracelets", collectionId: "col_signature",
    price: 19000, sku: "AJS-BR-402", material: "Sterling Silver", colour: "Silver",
    occasion: "everyday", dimensions: "Inner circumference 17 cm, adjustable", weight: "9.4 g",
    featured: true, position: 4, age: 55,
    subtitle: "An open cuff with a hand-hammered surface",
    description: "A generous open cuff, hammered in one sitting so the texture travels continuously around the arm.",
    care: "Adjust gently by hand at the open ends only.",
    images: [{ url: "/media/product-bracelet.jpg", alt: "Hammered silver cuff resting on a pale stone" }],
    variants: [{ name: "Small", group: "Size" }, { name: "Medium", group: "Size" }, { name: "Large", group: "Size" }],
  }),
  p({
    slug: "moonstone-pendant", name: "Moonstone Pendant", categoryId: "cat_pendants", collectionId: "col_gemstone",
    price: 22000, sku: "AJS-PD-509", material: "Sterling Silver", gemstone: "Rainbow Moonstone",
    colour: "Silver / Pearl White", occasion: "gift", dimensions: "Cabochon 12 × 16 mm; chain 45 cm",
    weight: "3.2 g", featured: true, isNew: true, bestSeller: false, position: 5, age: 9, stock: 2,
    badge: "Limited", subtitle: "A pale stone with an inner glow",
    description: "A rose-cut moonstone set in a fine silver bezel — quiet colour that shifts as you move.",
    care: "Moonstone is a softer stone; store separately from harder pieces.",
    images: [{ url: "/media/product-ring.jpg", alt: "Moonstone pendant in a silver bezel" }],
  }),
  p({
    slug: "vow-bridal-set", name: "Vow Bridal Set", categoryId: "cat_sets", collectionId: "col_bridal",
    price: 65000, sku: "AJS-ST-611", material: "Sterling Silver", gemstone: "Freshwater Pearl",
    colour: "Silver / Ivory", occasion: "wedding", dimensions: "Necklace 42 cm; earrings 24 mm",
    weight: "18.6 g", featured: true, position: 6, age: 70, stock: 1,
    subtitle: "Necklace and earrings, considered as one",
    description: "A restrained bridal pairing — a fine silver chain with a single pearl, and matching pearl drops.",
    care: "Have the studio service the set before each season of wear.",
    images: [{ url: "/media/product-necklace.jpg", alt: "Bridal silver necklace and earring set" }],
    variants: [{ name: "Necklace + Earrings", group: "Set" }, { name: "Necklace only", group: "Set" }],
  }),
  p({
    slug: "initial-disc-pendant", name: "Initial Disc Pendant", categoryId: "cat_pendants",
    collectionId: "col_personalised", price: 9000, sku: "AJS-PD-702", material: "Sterling Silver",
    colour: "Silver", occasion: "gift", dimensions: "Disc 11 mm; chain 42 cm", weight: "2.1 g",
    featured: true, isNew: true, position: 7, age: 12,
    subtitle: "One initial, hand-stamped",
    description: "A brushed silver disc hand-stamped with a single initial — add the name of a person, a place or a date.",
    care: "Engraved surfaces collect less polish; wipe with a dry cloth.",
    images: [{ url: "/media/product-necklace.jpg", alt: "Silver initial disc pendant" }],
    variants: [{ name: "A – F", group: "Initial" }, { name: "G – M", group: "Initial" }, { name: "N – S", group: "Initial" }, { name: "T – Z", group: "Initial" }],
  }),
  p({
    slug: "arch-statement-earrings", name: "Arch Statement Earrings", categoryId: "cat_statement",
    collectionId: "col_limited-edition", price: 35000, comparePrice: 40000, sku: "AJS-ER-804",
    material: "Sterling Silver", colour: "Silver", occasion: "festive",
    dimensions: "Drop 64 mm", weight: "7.8 g (pair)", featured: false, isNew: true,
    position: 8, age: 5, stock: 3, badge: "Limited",
    subtitle: "Sculptural arches for evenings that matter",
    description: "Two flattened arcs in high-polished silver, light enough to forget you are wearing them until someone asks.",
    care: "Store flat so the arcs keep their form.",
    images: [{ url: "/media/product-earrings.jpg", alt: "Sculptural silver arch statement earrings" }],
  }),
  p({
    slug: "quiet-bangle-stack", name: "Quiet Bangle Stack", categoryId: "cat_bangles", collectionId: "col_everyday-elegance",
    price: 28000, sku: "AJS-BG-905", material: "Sterling Silver", colour: "Silver",
    occasion: "everyday", dimensions: "Set of three, 62 mm diameter", weight: "14.2 g",
    featured: false, bestSeller: true, salesCount: 96, position: 9, age: 90,
    subtitle: "Three bangles, cast from one original",
    description: "Three fine bangles with a softly irregular profile — worn together they sound almost like nothing at all.",
    care: "Remove individually; the stack is lighter when the pieces stay separate.",
    images: [{ url: "/media/product-bracelet.jpg", alt: "Stack of three silver bangles" }],
    variants: [{ name: "Set of 3", group: "Set" }, { name: "Single bangle", group: "Set" }],
  }),
  p({
    slug: "onyx-signet-ring", name: "Onyx Signet Ring", categoryId: "cat_rings", collectionId: "col_gemstone",
    price: 23000, sku: "AJS-RG-1007", material: "Sterling Silver", gemstone: "Black Onyx",
    colour: "Silver / Black", occasion: "anniversary", dimensions: "Face 12 × 10 mm; band 3 mm",
    weight: "6.3 g", featured: true, position: 10, age: 30, salesCount: 61,
    subtitle: "A signet with a dark stone, cut flat",
    description: "A flat-cut onyx seated in a simple silver frame — the most architectural piece in the studio.",
    care: "Onyx is durable but can chip; avoid knocks against hard edges.",
    images: [{ url: "/media/product-ring.jpg", alt: "Silver signet ring with a flat black onyx" }],
    variants: [{ name: "Size 14", group: "Size" }, { name: "Size 16", group: "Size" }, { name: "Size 18", group: "Size" }],
  }),
  p({
    slug: "linea-bracelet", name: "Linea Bracelet", categoryId: "cat_bracelets", collectionId: "col_everyday-elegance",
    price: 11500, sku: "AJS-BR-1102", material: "Sterling Silver", colour: "Silver",
    occasion: "everyday", dimensions: "18 cm adjustable; 1.8 mm profile", weight: "3.4 g",
    featured: false, isNew: true, position: 11, age: 2,
    subtitle: "The plainest bracelet we make",
    description: "A single line of silver with a small continuous clasp — the piece to wear with a watch.",
    care: "Keep the clasp clean; a little warm water and a soft cloth is enough.",
    images: [{ url: "/media/product-bracelet.jpg", alt: "Fine silver line bracelet" }],
  }),
  p({
    slug: "anniversary-heart-pendant", name: "Anniversary Heart Pendant", categoryId: "cat_pendants",
    collectionId: "col_personalised", price: 11000, sku: "AJS-PD-1203", material: "Sterling Silver",
    colour: "Silver", occasion: "anniversary", dimensions: "Heart 9 mm; chain 42 cm", weight: "1.9 g",
    featured: false, position: 12, age: 45,
    subtitle: "A date, engraved on the reverse",
    description: "A small silver heart, engraved on the back with a date of your choosing.",
    care: "Engraved dates are deepest when kept dry.",
    images: [{ url: "/media/product-necklace.jpg", alt: "Silver heart pendant with engraved date" }],
  }),
  p({
    slug: "gilded-bridal-earrings", name: "Gilded Bridal Earrings", categoryId: "cat_earrings",
    collectionId: "col_bridal", price: 25000, sku: "AJS-ER-1304", material: "Sterling Silver, Gold Vermeil",
    gemstone: "Freshwater Pearl", colour: "Gold / Ivory", occasion: "wedding",
    dimensions: "Drop 38 mm", weight: "5.2 g (pair)", featured: false, position: 13, age: 60,
    subtitle: "Pearl drops with a warm gold finish",
    description: "A bridal drop finished in gold vermeil — warm next to ivory and rose tones.",
    care: "Vermeil wears with friction; store separately and avoid abrasive cloths.",
    images: [{ url: "/media/product-earrings.jpg", alt: "Gold vermeil bridal pearl drop earrings" }],
  }),
];

const reviews = [
  { productId: "prd_tide-ring", author: "Hira S.", rating: 5, title: "Wears beautifully every day", body: "I have not taken it off since it arrived. The pearl catches the light without being fussy.", verified: true, createdAt: daysAgo(11) },
  { productId: "prd_tide-ring", author: "Amna K.", rating: 5, body: "The finish feels genuinely handmade — small variations that I love.", verified: true, createdAt: daysAgo(31) },
  { productId: "prd_horizon-teardrop-necklace", author: "Sana R.", rating: 5, title: "The everyday chain I was looking for", body: "Fine enough to sleep in, and it survived a very long wedding season.", verified: true, createdAt: daysAgo(8) },
  { productId: "prd_horizon-teardrop-necklace", author: "Noor F.", rating: 4, body: "Lovely pendant. I sized up the chain and I am glad I did.", verified: true, createdAt: daysAgo(26) },
  { productId: "prd_kiln-cuff", author: "Mehwish A.", rating: 5, body: "Substantial without being heavy. The hammering is beautiful in daylight.", verified: true, createdAt: daysAgo(17) },
  { productId: "prd_meridian-hammered-hoops", author: "Zoya I.", rating: 5, body: "Light on the ear and they move beautifully.", verified: true, createdAt: daysAgo(5) },
  { productId: "prd_initial-disc-pendant", author: "Rabia N.", rating: 5, body: "Bought two for my sisters with their initials. The stamping is crisp.", verified: true, createdAt: daysAgo(14) },
].map((r, i) => ({ id: `rev_${i + 1}`, ...r }));

const articles = [
  {
    id: "art_1", slug: "how-to-layer-silver-necklaces", title: "How to layer silver necklaces without the tangle",
    category: "Styling Guides", readingTime: 5, featured: true, status: "PUBLISHED",
    excerpt: "Three lengths, two textures and one rule about clasps — a studio guide to building a layered neckline that works with what you already own.",
    image: "/media/product-necklace.jpg", imageAlt: "Layered silver necklaces on ivory linen",
    seoTitle: "How to layer silver necklaces",
    seoDescription: "A studio guide to layering silver necklaces — chain lengths, textures and the small details that stop a necklace stack from tangling.",
    publishedAt: daysAgo(9), updatedAt: daysAgo(9),
    content: `## Start with three lengths\n\nA layered neckline reads best when the chains sit at clearly different points: a short 40–42 cm piece near the collarbone, a 46 cm chain below it, and a 50–55 cm pendant as the lowest note.\n\n## Mix texture, not colour\n\nKeep every layer in the same metal, and vary the texture instead — a fine cable chain, a slightly heavier curb, and one pendant. The eye reads the difference as depth.\n\n## The clasp rule\n\nTurn every clasp to the back of the neck as you fasten. It sounds obvious; it is the single most common reason a stack tangles by evening.\n\n## Give the layers somewhere to sit\n\nA pendant needs space around it. If your longest chain carries a stone, keep the layer above it plain.`,
  },
  {
    id: "art_2", slug: "caring-for-sterling-silver", title: "Caring for sterling silver, honestly",
    category: "Jewellery Care", readingTime: 4, featured: false, status: "PUBLISHED",
    excerpt: "Tarnish is not damage. What actually causes it, how to remove it without abrasive cloths, and when to send a piece back to the studio.",
    image: "/media/product-bracelet.jpg", imageAlt: "Hammered silver cuff receiving a polish",
    seoTitle: "Caring for sterling silver",
    seoDescription: "What causes silver tarnish, how to clean it safely at home, and when a piece should come back to the studio for servicing.",
    publishedAt: daysAgo(28), updatedAt: daysAgo(28),
    content: `## Tarnish is chemistry, not neglect\n\nSilver reacts with sulphur in air, wool and some cosmetics. A slightly warm, dry cloth removes most surface tarnish; abrasive polishes remove silver along with it, which is why they should be a last resort.\n\n## The everyday routine\n\nWear your silver often — the oils on skin slow tarnish. Store pieces dry, in the pouch or box they arrived in, away from direct light.\n\n## When to ask us\n\nIf a clasp feels loose, a stone moves in its setting, or an engraving has worn, send it back. Most servicing is done at the bench in a few days.`,
  },
  {
    id: "art_3", slug: "choosing-a-bridal-piece-you-will-wear-again", title: "Choosing a bridal piece you will wear again",
    category: "Collection Stories", readingTime: 6, featured: false, status: "PUBLISHED",
    excerpt: "Bridal jewellery is an investment in memory. A short, unromantic guide to choosing forms that survive the day after.",
    image: "/media/product-necklace.jpg", imageAlt: "Bridal pearl necklace and earrings",
    seoTitle: "Choosing bridal jewellery you will wear again",
    seoDescription: "How to choose bridal silver jewellery that works after the wedding day — weight, length and the pieces worth remembering.",
    publishedAt: daysAgo(52), updatedAt: daysAgo(52),
    content: `## Weight is a promise\n\nA necklace worn for fourteen hours should feel like almost nothing at the end of the evening. Ask about the weight before the design.\n\n## Length decides everything\n\nA neckline that sits at the collarbone is the most versatile thing you can own. Necklaces designed for a specific neckline are wonderful on the day and difficult afterwards.\n\n## Buy for the second occasion\n\nThe piece worth buying is the one that works for the next ten anniversaries, not only for the photographs.`,
  },
];

const KEYWORD_ARTICLES = [
  {
    id: "art_4",
    slug: "best-silver-rings-in-oman",
    title: "Silver rings in Oman: how to choose one worth keeping",
    category: "Buying Guides",
    readingTime: 8,
    featured: false,
    status: "PUBLISHED",
    excerpt:
      "What a 925 hallmark actually promises, why two silver rings of the same design can differ by twenty rials, and how to pick a ring that survives daily wear in Oman's heat.",
    image: "/media/product-ring.jpg",
    imageAlt: "Hand-finished sterling silver ring resting on ivory linen",
    seoTitle: "Silver rings in Oman: a 925 buying guide",
    seoDescription:
      "A practical guide to buying silver rings in Oman: reading the 925 hallmark, understanding weight-based pricing, sizing for the Gulf climate, and what separates a piece that lasts from one that does not. Muscat studio, delivery across the Sultanate.",
    publishedAt: daysAgo(3),
    updatedAt: daysAgo(3),
    content: `Silver is the metal Oman has worn longest. Before the oil years, a family's savings were as likely to be held in a silver bracelet or a stack of rings as in a bank, and the craft that grew around that habit — engraving, filigree, hand-set stones on a bench in Muttrah — is still the reference point for what good silver work looks like here.

Which is exactly why buying a silver ring in Oman is more confusing than it should be. The same design, sold in two shops a hundred metres apart, can differ in price by twenty rials and in quality by far more than that. This guide is what we would tell a friend before they spent money.

## Start with the hallmark, not the price tag

Genuine silver in Oman is normally stamped **925**, meaning 92.5% pure silver alloyed with copper for strength. It is the international sterling standard, and it is the single most useful thing you can check.

Two warnings worth knowing:

- **Silver-plated is not silver.** Traditional-looking pieces are frequently base metal with a silver wash. The plating wears through at the high points within months — the inner curve of a ring, the edge of a band. The price should reflect that honestly, and if a shop will not tell you which you are looking at, that is your answer.
- **No stamp is not automatically bad.** Some genuinely fine older Omani pieces predate hallmarking conventions, and hand-worked village pieces are often unstamped. But for anything bought new, ask.

In a souq, a fair question is simply: *"Is this pure silver, and where is the stamp?"* A seller who knows their stock will show you without hesitation.

## Why prices for "the same" ring vary so much

Silver in Oman is largely sold by weight, with the making charge added on top. That produces three tiers you will meet quickly:

- **Light, machine-finished rings** land in the low single digits to around 10 OMR.
- **Solid hand-finished silver with a stone** — the range most people actually want — sits roughly between 10 and 30 OMR.
- **Heavy heritage work, hand-engraved or antique** runs considerably higher, and often carries a premium for craft rather than for metal.

The weight tells you the metal cost. The making charge tells you everything about the craft. Ask for both separately, because a heavy ring at a low price and a light ring at a high price are usually telling you different stories about how they were made.

One practical note on that: a ring priced purely against the silver rate, with no visible bench work, is a commodity. There is nothing wrong with that — but do not pay heritage prices for it.

## The sizing problem nobody mentions

Oman is hot, and fingers change size across a Muscat summer. Hands swell in the afternoon and in the humidity, and shrink again in air-conditioned rooms. Two consequences:

1. **Buy for the afternoon, not the morning.** A ring that is comfortable at 9am may need soap to remove by 6pm.
2. **Choose a form that tolerates change.** A slightly wider band spreads pressure and feels looser than a thin one at the same internal diameter. Open and adjustable designs exist for exactly this reason — the [Meridian open ring](/products/meridian-hoops) style of construction is forgiving.

If you are between sizes, size up and add a thin spacer rather than sizing down. You cannot stretch a ring without thinning the band, and a thinned band is where cracks begin.

## The details that predict whether it lasts

Ignore the finish for a moment — polish is the easiest thing to fake. Look at these instead:

**The joint, if there is one.** On a band with a seam, the join should be invisible and flush. A visible line or a slight step is where it will eventually part.

**The setting, if there is a stone.** Press gently with a fingernail — the stone should not move at all. A prong should sit over the stone's edge, not beside it. Loose settings are the most common repair we see, and they are almost always visible on day one.

**The weight distribution.** A well-made ring feels balanced — no point where the metal suddenly thins. Run a thumbnail around the inside of the band; it should feel even.

**The inside finish.** Cheap rings are polished on the outside and left rough within. Rough interiors trap moisture and salt, and that is what drives tarnish into the metal rather than onto it.

## Caring for silver in a Gulf climate

Humidity, salt air along the coast, sunscreen, and perfume are the four things that accelerate tarnish here. The routine is short:

- Wear it. Skin oils genuinely slow oxidation.
- Take rings off before swimming, the gym, and applying lotion or perfume.
- Store dry, in the pouch or box, away from bathroom steam.
- A soft dry cloth is enough for routine cleaning. Abrasive polishes remove silver along with the tarnish.

We wrote a longer piece on [caring for sterling silver](/journal/caring-for-sterling-silver) if you want the full method.

## Trying before you buy

There is no substitute for trying a ring on, and we would rather say that plainly than pretend otherwise. If you are in Muscat, write to the studio and arrange a viewing. If you are ordering from Sohar, Salalah, Nizwa or anywhere else in the Sultanate, measure a ring you already own — internal diameter in millimetres — and tell us the number rather than a size letter. It is the only measurement that does not get lost in translation.

Browse the [full ring collection](/shop?category=rings), or read about [how our silver pieces are made](/pages/our-story) before you decide.`,
  },
  {
    id: "art_5",
    slug: "buying-jewellery-in-oman-what-things-actually-cost",
    title: "What jewellery actually costs in Oman — and where the money goes",
    category: "Buying Guides",
    readingTime: 9,
    featured: true,
    status: "PUBLISHED",
    excerpt:
      "Silver from under a rial a gram, gold sold by daily rate, making charges you can negotiate. A plain-spoken breakdown of how jewellery pricing works in Oman, so you know what you are being quoted.",
    image: "/media/product-necklace.jpg",
    imageAlt: "Silver and gold-plated necklaces arranged on a stone surface",
    seoTitle: "Jewellery prices in Oman, explained",
    seoDescription:
      "How jewellery is priced in Oman: the daily gold and silver rate, making charges, why souq and mall prices differ, and how to buy well on any budget. Muscat studio, delivery across the Sultanate.",
    publishedAt: daysAgo(1),
    updatedAt: daysAgo(1),
    content: `Almost every question about buying jewellery in Oman eventually comes back to one thing: why does this cost what it costs? The answer is more mechanical than most shops make it sound, and once you can see the arithmetic, the market stops being intimidating.

## Gold is a rate. Silver is a rate too.

Gold in Oman is priced off a daily rate quoted per gram, by karat. 22-carat is the traditional standard for bridal and investment pieces; 18-carat is more common in contemporary and diamond-set work because it holds stones better. Because the rate moves daily, the same bangle genuinely does cost something different on Thursday than it did on Monday — that part is not a sales tactic.

Silver works the same way but at a very different magnitude. At the time of writing, silver trades around **one rial per gram**, against gold in the tens of rials per gram. That single fact is why silver is the sensible entry point for anyone who wants real metal rather than plated fashion jewellery. A solid sterling ring is a fraction of the gold equivalent — often by a factor of twenty or more.

You can check the published rate yourself any morning; shops quote against it openly, and a shop that will not is worth a second look.

## The number that actually decides the price

The metal rate is the easy part. What varies — and what you can negotiate — is the **making charge**: the labour fee, usually applied per gram, for turning metal into a piece. This is where two shops can quote wildly different totals for what looks like the same necklace.

Some rough guidance on real prices around Muscat:

| What you are buying | Typical range |
| --- | --- |
| Light silver ring, machine-finished | 3–10 OMR |
| Solid silver ring with a stone | 10–30 OMR |
| Sterling silver bracelet, traditional design | 15–40 OMR |
| Gold-plated silver set, festive | 20–60 OMR |
| Gold-plated silver heritage pieces (moria, martasha) | 100–500+ OMR |
| Solid gold bridal work | Priced on weight, plus making |

The lesson in that table is that "cheap" and "expensive" are not opposites in this market — they describe different materials and different amounts of hand work. A 12 rial gold-plated silver ring and a 120 rial gold-plated silver necklace are not a pricing error. One is a ring; the other probably took days.

## Souq, mall, or studio — and what each is good at

These three channels exist for different reasons, and knowing which one you are standing in changes how you should behave.

**The souq** — Muttrah above all — is where the widest range and the best traditional work live, including pieces made for actual Omani ceremonies that mall catalogues never carry. Prices are negotiable, opening quotes run well above the settling price, and the craft knowledge behind the counter is often genuine and deep. It is also where you are most likely to be offered plated goods as silver, so ask about hallmarks.

**The mall** exists for fixed prices, certification, air conditioning and no negotiation. You pay for the certainty. That is a legitimate trade, particularly for certified diamonds.

**Independent studios** sit between the two: smaller ranges, fixed pricing, and a named person who will still be there when a clasp needs attention in two years. If you want a piece made or altered, this is usually where it happens.

One behavioural note that saves people money in the souq: decide your ceiling before you engage, ask for the "best price" politely rather than haggling hard, and never negotiate on something you do not intend to buy. A calm counter-offer lands better than a theatrical one.

## Buying on a budget without buying something that fails

The cheapest jewellery in Oman is not the lowest-priced jewellery — it is the piece you still wear in three years. Some rules that hold at every budget:

- **Prefer solid silver over plating** if the piece will be worn daily. Plating fails at contact points, and no amount of care prevents it.
- **Spend on the clasp and the setting, not the decoration.** These are what break.
- **Buy one piece you love rather than three you tolerate.** A stack of thin silver rings is a look; a stack of rings that turn your finger green is a refund.
- **Ask what happens after the sale.** Repolishing, resizing and clasp replacement are the things you will actually need. A studio that services its own work is worth paying a little more for.

## Where the money goes, honestly

On a piece of studio silver, roughly: the metal is a modest share, the making charge is the largest single component, and the rest covers finishing, packaging and the cost of standing behind it. That is not a secret and it is not unique to us — it is how bench-made jewellery has always been costed.

What separates a good buy from a bad one is almost never the metal rate. It is whether the making was done with care, and whether anyone will still be able to help you with it next year.

If you want to see how our own pieces are costed and finished, look at the [ring collection](/shop?category=rings) for the entry point and the [bridal collection](/collections/bridal) for the top of the range. For the specific question of choosing silver, we wrote a longer guide on [silver rings in Oman](/journal/best-silver-rings-in-oman).`,
  },
];

const faqs = [
  { group: "Orders", question: "How long does delivery take?", answer: "In-stock pieces are dispatched within 2 working days and usually arrive within 1–3 working days anywhere in Oman, with Gulf delivery by arrangement. Made-to-order and engraved pieces need 7–10 working days at the bench before dispatch." },
  { group: "Orders", question: "Can I request a made-to-order piece?", answer: "Yes. Many studio designs can be made to order, and we also accept a limited number of bespoke commissions each month. Write to the studio with your idea, a deadline, and any reference images." },
  { group: "Orders", question: "Do you ship internationally?", answer: "We ship internationally by arrangement. Contact the studio with the destination address and we will confirm courier options and any applicable duties before dispatching." },
  { group: "Care", question: "What is your jewellery care advice?", answer: "Keep silver dry and stored in the pouch supplied. Remove jewellery before swimming, exercising or applying lotions and perfumes. A soft, dry cloth is enough for everyday cleaning." },
  { group: "Care", question: "Do you service pieces after purchase?", answer: "Yes. Repolishing, clasp replacement, re-stringing and engraving are all possible at the bench. Get in touch with a photograph of the piece and we will advise." },
  { group: "Returns", question: "What is your returns policy?", answer: "Unworn pieces in their original packaging may be returned within 14 days of delivery for a credit or exchange. Engraved, personalised and made-to-order pieces are final sale unless faulty." },
  { group: "Returns", question: "Is the packaging suitable for gifting?", answer: "Every piece arrives in a studio box with a care card and a cotton pouch. Add a gift note at checkout and we will write it by hand." },
];

const campaigns = [
  { id: "cmp_hero", key: "hero", eyebrow: "The Studio, 2026", title: "An expression of elegance. A piece of your story.",
    copy: "Discover jewellery created to celebrate individuality, meaningful moments, and timeless beauty.",
    ctaLabel: "Explore collections", ctaHref: "/collections", image: "/media/hero-atelier.jpg", active: true,
    eyebrowAr: "الاستوديو، ٢٠٢٦", titleAr: "تعبير عن الأناقة. قطعة من قصتك.",
    copyAr: "اكتشف مجوهرات صُممت للاحتفاء بالتميّز واللحظات التي تُعنى بها، والجمال الذي لا يخضع للزمن.",
    ctaLabelAr: "استكشف المجموعات" },
  { id: "cmp_gifting", key: "gifting", eyebrow: "The Art of Giving", title: "The art of giving",
    copy: "Discover pieces that make every moment unforgettable.",
    ctaLabel: "Explore gifting", ctaHref: "/gifting", image: "/media/editorial-gifting.jpg", active: true,
    eyebrowAr: "فنّ الإهداء", titleAr: "فنّ الإهداء", copyAr: "اكتشف قطعاً تجعل كل لحظة لا تُنسى.",
    ctaLabelAr: "استكشف الهدايا" },
  { id: "cmp_atelier", key: "atelier", eyebrow: "The Jewellery Atelier", title: "Beauty is in every detail.",
    copy: "Explore the form, finish and fine details that make every piece distinctive.",
    ctaLabel: "Discover the atelier", ctaHref: "/atelier", image: null, active: true,
    eyebrowAr: "مشغل المجوهرات", titleAr: "الجمال في كل تفصيل.",
    copyAr: "اكتشف الشكل والتشطيب والتفاصيل الدقيقة التي تمنح كل قطعة تميّزها.",
    ctaLabelAr: "اكتشف المشغل" },
];

// Photography slots — every collection carries a real image, and pieces with a
// second angle get one so the product card can cross-fade on hover.
const COLLECTION_IMAGES = {
  bridal: ["/media/collection-bridal-1120.webp", "/media/collection-bridal-1120.webp"],
  gemstone: ["/media/collection-gemstone-1120.webp", "/media/collection-gemstone-1120.webp"],
  signature: ["/media/hero-model.webp", "/media/hero-atelier-1920.webp"],
  "everyday-elegance": ["/media/product-necklace-840.webp", "/media/hero-model.webp"],
  personalised: ["/media/product-ring-840.webp", null],
  "limited-edition": ["/media/product-earrings-840.webp", null],
};

for (const collection of collections) {
  const slot = COLLECTION_IMAGES[collection.slug];
  if (!slot) continue;
  collection.image = slot[0];
  if (slot[1]) collection.heroImage = slot[1];
}

const SECOND_ANGLE = {
  prd_tide_ring: "/media/product-ring-560.webp",
};

products.forEach((product) => {
  const angle = {
    "tide-ring": ["/media/product-ring-560.webp", "Tide Ring — detail of the pearl setting"],
    "horizon-teardrop-necklace": ["/media/hero-model.webp", "The teardrop chain worn at the collarbone"],
    "meridian-hammered-hoops": ["/media/product-earrings-560.webp", "Hammered surface detail"],
    "kiln-cuff": ["/media/product-bracelet-560.webp", "The cuff shown open"],
    "moonstone-pendant": ["/media/collection-gemstone-1120.webp", "Moonstone beside the studio's stone selection"],
    "vow-bridal-set": ["/media/collection-bridal-1120.webp", "The set on ivory silk"],
    "initial-disc-pendant": ["/media/product-necklace-560.webp", "The disc pendant beside its chain"],
    "arch-statement-earrings": ["/media/product-earrings-840.webp", "Both arches, seen together"],
    "quiet-bangle-stack": ["/media/product-bracelet-840.webp", "The bangles stacked"],
    "onyx-signet-ring": ["/media/product-ring-840.webp", "The onyx set flat in its bezel"],
  }[product.slug];
  const primaryMap = {
    "/media/product-ring.jpg": "/media/product-ring-840.webp",
    "/media/product-necklace.jpg": "/media/product-necklace-840.webp",
    "/media/product-earrings.jpg": "/media/product-earrings-840.webp",
    "/media/product-bracelet.jpg": "/media/product-bracelet-840.webp",
  };
  product.images = product.images.map((image) => ({ ...image, url: primaryMap[image.url] ?? image.url }));
  if (angle) {
    product.images.push({
      id: `${product.slug}-img-alt`,
      url: angle[0],
      alt: angle[1],
      position: product.images.length,
    });
  }
});

const settings = [
  { key: "store.name", value: "Asim Jewellery Studio" },
  { key: "store.email", value: "studio@asimjewellery.com" },
  { key: "store.phone", value: "+968" },
  { key: "store.instagram", value: "https://www.instagram.com/asimsilverjewellery" },
  { key: "store.currency", value: "OMR" },
  { key: "store.freeShippingThreshold", value: "20000" },
  { key: "store.shippingFlat", value: "500" },
  { key: "store.city", value: "Muscat" },
  { key: "store.country", value: "Oman" },
];

const admins = [
  { id: "adm_owner", name: "Studio Admin", email: "admin@asimjewellery.com",
    passwordHash: bcrypt.hashSync("AsimStudio2026!", 10), role: "ADMIN", createdAt: iso(now) },
];

const store = { admins, customers: [], categories, collections, products, reviews, orders: [], articles: [...articles, ...KEYWORD_ARTICLES],
  enquiries: [], subscribers: [], campaigns, faqs: faqs.map((f, i) => ({ id: `faq_${i + 1}`, ...f, position: i })), settings };

mkdirSync("src/data", { recursive: true });
const json = JSON.stringify(store, null, 2);
writeFileSync("src/data/seed-store.json", json);

// The serverless build cannot read src/ at runtime, so the same catalogue is
// also emitted as a TypeScript module that the bundler carries into the build.
// Deriving it here — rather than leaving it as a hand-maintained copy — is what
// stopped the two drifting apart and shipping rupee prices to production.
writeFileSync(
  "src/lib/db/seed-data.ts",
  `/**
 * Launch catalogue, bundled with the server.
 *
 * GENERATED by scripts/generate-seed.mjs — edit that file, not this one.
 * Kept as TypeScript rather than JSON so the serverless build always carries a
 * copy: a runtime read from src/ would resolve to nothing in production.
 */
export const SEED_STORE = ${json} as const;
`,
);
console.log("seed written:", products.length, "products,", categories.length, "categories,", collections.length, "collections");
console.log("  src/data/seed-store.json + src/lib/db/seed-data.ts");
