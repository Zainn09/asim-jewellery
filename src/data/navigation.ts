/**
 * Navigation + top-level merchandising taxonomy.
 * Everything here is editable from the store console (Settings → Navigation copy),
 * but the shipped defaults live in one place so the mega menu stays consistent
 * across desktop, mobile and the search panel.
 */

/** Arabic copy for an item. Optional so a missing translation falls back. */
export interface NavLabel {
  labelAr?: string;
  descriptionAr?: string;
}

/**
 * A photograph pair for a category link.
 *
 * Both frames come from real catalogue products — nothing is invented — so the
 * mega menu can show what the category actually looks like. The second frame
 * is the product's alternate shot, revealed on hover.
 */
export interface NavPreview {
  primary: string;
  secondary?: string;
  alt: string;
  /** Product the frames belong to, for the visible caption. */
  productName: string;
}

export interface NavLink extends NavLabel {
  label: string;
  href: string;
  icon?: string;
  description?: string;
  preview?: NavPreview;
}

export interface MegaColumn {
  title: string;
  titleAr?: string;
  links: NavLink[];
}

export interface NavItem extends NavLabel {
  label: string;
  href: string;
  mega?: "shop" | "collections" | "story";
  columns?: MegaColumn[];
}

/**
 * Pick the label for the active language.
 *
 * Arabic is the primary market, but the English label doubles as the fallback:
 * an untranslated link degrades to readable English rather than to an empty
 * gap, and the gap is visible at a glance so it gets fixed.
 */
export function navLabel(item: NavLabel & { label: string }, locale: string): string {
  return locale === "ar" && item.labelAr ? item.labelAr : item.label;
}

export function navDescription(
  item: NavLabel & { description?: string },
  locale: string,
): string | undefined {
  return locale === "ar" && item.descriptionAr ? item.descriptionAr : item.description;
}

export const PRIMARY_NAV: NavItem[] = [
  { label: "Home", labelAr: "الرئيسية", href: "/" },
  { label: "Shop", labelAr: "المتجر", href: "/shop", mega: "shop" },
  { label: "Collections", labelAr: "المجموعات", href: "/collections", mega: "collections" },
  { label: "New Arrivals", labelAr: "وصل حديثاً", href: "/shop?sort=newest" },
  { label: "Our Story", labelAr: "قصتنا", href: "/pages/our-story", mega: "story" },
  { label: "Journal", labelAr: "المجلة", href: "/journal" },
];

export const SHOP_COLUMNS: MegaColumn[] = [
  {
    title: "Shop by Category",
    titleAr: "تسوّق حسب الفئة",
    links: [
      { label: "Rings", labelAr: "خواتم", href: "/shop?category=rings",
        preview: { primary: "/media/product-ring-840.webp", secondary: "/media/product-ring-560.webp", alt: "Handmade silver ring with a single freshwater pearl, shot on stone", productName: "Tide Ring" }, icon: "circle-dot" },
      { label: "Necklaces", labelAr: "قلائد", href: "/shop?category=necklaces",
        preview: { primary: "/media/product-necklace-840.webp", secondary: "/media/collection-bridal-1120.webp", alt: "Fine silver chain with teardrop pendant on ivory linen", productName: "Horizon Teardrop Necklace" }, icon: "link" },
      { label: "Earrings", labelAr: "أقراط", href: "/shop?category=earrings",
        preview: { primary: "/media/product-earrings-840.webp", secondary: "/media/product-earrings-560.webp", alt: "Pair of hammered silver drop earrings on travertine", productName: "Meridian Hammered Hoops" }, icon: "gem" },
      { label: "Bracelets", labelAr: "أساور", href: "/shop?category=bracelets",
        preview: { primary: "/media/product-bracelet-840.webp", secondary: "/media/product-bracelet-560.webp", alt: "Hammered silver cuff resting on a pale stone", productName: "Kiln Cuff" }, icon: "circle" },
      { label: "Bangles", labelAr: "غوايش", href: "/shop?category=bangles",
        preview: { primary: "/media/product-bracelet-840.webp", secondary: "/media/product-bracelet-560.webp", alt: "Stack of three silver bangles", productName: "Quiet Bangle Stack" }, icon: "circle-ellipsis" },
      { label: "Pendants", labelAr: "دلايات", href: "/shop?category=pendants",
        preview: { primary: "/media/product-ring-840.webp", secondary: "/media/collection-gemstone-1120.webp", alt: "Moonstone pendant in a silver bezel", productName: "Moonstone Pendant" }, icon: "diamond" },
      { label: "Jewellery Sets", labelAr: "أطقم مجوهرات", href: "/shop?category=sets",
        preview: { primary: "/media/product-necklace-840.webp", secondary: "/media/collection-bridal-1120.webp", alt: "Bridal silver necklace and earring set", productName: "Vow Bridal Set" }, icon: "layers" },
      { label: "Statement Jewellery", labelAr: "قطع لافتة", href: "/shop?category=statement",
        preview: { primary: "/media/product-earrings-840.webp", secondary: "/media/collection-gemstone-1120.webp", alt: "Sculptural silver arch statement earrings", productName: "Arch Statement Earrings" }, icon: "sparkles" },
    ],
  },
  {
    title: "Shop by Collection",
    titleAr: "تسوّق حسب المجموعة",
    links: [
      { label: "Signature Collection", labelAr: "مجموعة التوقيع", href: "/collections/signature" },
      { label: "Everyday Elegance", labelAr: "أناقة كل يوم", href: "/collections/everyday-elegance" },
      { label: "Bridal Collection", labelAr: "مجموعة العروس", href: "/collections/bridal" },
      { label: "Gemstone Collection", labelAr: "مجموعة الأحجار الكريمة", href: "/collections/gemstone" },
      { label: "Personalised Jewellery", labelAr: "مجوهرات مخصّصة", href: "/collections/personalised" },
      { label: "Limited Edition", labelAr: "إصدار محدود", href: "/collections/limited-edition" },
      { label: "Best Sellers", labelAr: "الأكثر طلباً", href: "/shop?sort=best-selling" },
      { label: "New Arrivals", labelAr: "وصل حديثاً", href: "/shop?sort=newest" },
    ],
  },
  {
    title: "Shop by Occasion",
    titleAr: "تسوّق حسب المناسبة",
    links: [
      { label: "Wedding", labelAr: "زفاف", href: "/shop?occasion=wedding" },
      { label: "Engagement", labelAr: "خطوبة", href: "/shop?occasion=engagement" },
      { label: "Anniversary", labelAr: "ذكرى سنوية", href: "/shop?occasion=anniversary" },
      { label: "Birthday", labelAr: "عيد ميلاد", href: "/shop?occasion=birthday" },
      { label: "Valentine's Day", labelAr: "عيد الحب", href: "/shop?occasion=valentines" },
      { label: "Festive Celebrations", labelAr: "مناسبات وأعياد", href: "/shop?occasion=festive" },
      { label: "Everyday Wear", labelAr: "للاستعمال اليومي", href: "/shop?occasion=everyday" },
      { label: "Gifts", labelAr: "هدايا", href: "/gifting" },
    ],
  },
];

export const STORY_LINKS: NavLink[] = [
  { label: "About the Studio", labelAr: "عن الاستوديو", href: "/pages/our-story", description: "The house, the philosophy, the people behind the bench.", descriptionAr: "الدار والفلسفة والأيادي التي تعمل خلف الطاولة." },
  { label: "Our Craftsmanship", labelAr: "حرفتنا", href: "/pages/craftsmanship", description: "How each piece moves from sketch to finished form.", descriptionAr: "كيف تنتقل كل قطعة من الرسم إلى صورتها النهائية." },
  { label: "Materials & Care", labelAr: "الخامات والعناية", href: "/pages/materials-and-care", description: "What we work in, and how to keep it beautiful.", descriptionAr: "ما نعمل به، وكيف تحافظين على جماله." },
  { label: "Personalisation", labelAr: "التخصيص", href: "/collections/personalised", description: "Engraving, initials and made-to-order pieces.", descriptionAr: "النقش والأحرف الأولى والقطع المصنوعة حسب الطلب." },
  { label: "Contact & Support", labelAr: "التواصل والدعم", href: "/contact", description: "Speak with the studio directly.", descriptionAr: "تحدّثي مع الاستوديو مباشرة." },
];

export const FOOTER_NAV = [
  {
    title: "Shop",
    titleAr: "المتجر",
    links: [
      { label: "All Jewellery", labelAr: "كل المجوهرات", href: "/shop" },
      { label: "New Arrivals", labelAr: "وصل حديثاً", href: "/shop?sort=newest" },
      { label: "Best Sellers", labelAr: "الأكثر طلباً", href: "/shop?sort=best-selling" },
      { label: "Collections", labelAr: "المجموعات", href: "/collections" },
      { label: "Gifting", labelAr: "الهدايا", href: "/gifting" },
    ],
  },
  {
    title: "The House",
    titleAr: "الدار",
    links: [
      { label: "Our Story", labelAr: "قصتنا", href: "/pages/our-story" },
      { label: "Craftsmanship", labelAr: "الحرفية", href: "/pages/craftsmanship" },
      { label: "Materials & Care", labelAr: "الخامات والعناية", href: "/pages/materials-and-care" },
      { label: "Journal", labelAr: "المجلة", href: "/journal" },
      { label: "Contact", labelAr: "تواصل معنا", href: "/contact" },
    ],
  },
  {
    title: "Client Care",
    titleAr: "خدمة العملاء",
    links: [
      { label: "Shipping & Returns", labelAr: "الشحن والإرجاع", href: "/pages/shipping-and-returns" },
      { label: "Jewellery Care", labelAr: "العناية بالمجوهرات", href: "/pages/materials-and-care" },
      { label: "FAQs", labelAr: "الأسئلة الشائعة", href: "/faqs" },
      { label: "Privacy Policy", labelAr: "سياسة الخصوصية", href: "/pages/privacy-policy" },
      { label: "Terms & Conditions", labelAr: "الشروط والأحكام", href: "/pages/terms" },
    ],
  },
];

export const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://www.instagram.com/asimsilverjewellery" },
];

/**
 * The rotating line above the header.
 *
 * Figures are interpolated rather than hard-coded so changing the delivery
 * threshold in the console cannot leave a stale amount scrolling past.
 */
export function announcements(locale: string, freeShipping: string): string[] {
  if (locale === "ar") {
    return [
      `توصيل مجاني للطلبات فوق ${freeShipping}`,
      "تُصنع يدوياً بدفعات صغيرة — لتُحفظ مدى العمر",
      "زوروا الاستوديو على إنستغرام @asimsilverjewellery",
    ];
  }
  return [
    `Complimentary delivery on orders above ${freeShipping}`,
    "Handcrafted in small batches — made to be kept",
    "Visit the studio on Instagram @asimsilverjewellery",
  ];
}
