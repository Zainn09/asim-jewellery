/**
 * Navigation + top-level merchandising taxonomy.
 * Everything here is editable from the store console (Settings → Navigation copy),
 * but the shipped defaults live in one place so the mega menu stays consistent
 * across desktop, mobile and the search panel.
 */

export interface NavLink {
  label: string;
  href: string;
  icon?: string;
  description?: string;
}

export interface MegaColumn {
  title: string;
  links: NavLink[];
}

export interface NavItem {
  label: string;
  href: string;
  mega?: "shop" | "collections" | "story";
  columns?: MegaColumn[];
}

export const PRIMARY_NAV: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop", mega: "shop" },
  { label: "Collections", href: "/collections", mega: "collections" },
  { label: "New Arrivals", href: "/shop?sort=newest" },
  { label: "Our Story", href: "/pages/our-story", mega: "story" },
  { label: "Journal", href: "/journal" },
];

export const SHOP_COLUMNS: MegaColumn[] = [
  {
    title: "Shop by Category",
    links: [
      { label: "Rings", href: "/shop?category=rings", icon: "circle-dot" },
      { label: "Necklaces", href: "/shop?category=necklaces", icon: "link" },
      { label: "Earrings", href: "/shop?category=earrings", icon: "gem" },
      { label: "Bracelets", href: "/shop?category=bracelets", icon: "circle" },
      { label: "Bangles", href: "/shop?category=bangles", icon: "circle-ellipsis" },
      { label: "Pendants", href: "/shop?category=pendants", icon: "diamond" },
      { label: "Jewellery Sets", href: "/shop?category=sets", icon: "layers" },
      { label: "Statement Jewellery", href: "/shop?category=statement", icon: "sparkles" },
    ],
  },
  {
    title: "Shop by Collection",
    links: [
      { label: "Signature Collection", href: "/collections/signature" },
      { label: "Everyday Elegance", href: "/collections/everyday-elegance" },
      { label: "Bridal Collection", href: "/collections/bridal" },
      { label: "Gemstone Collection", href: "/collections/gemstone" },
      { label: "Personalised Jewellery", href: "/collections/personalised" },
      { label: "Limited Edition", href: "/collections/limited-edition" },
      { label: "Best Sellers", href: "/shop?sort=best-selling" },
      { label: "New Arrivals", href: "/shop?sort=newest" },
    ],
  },
  {
    title: "Shop by Occasion",
    links: [
      { label: "Wedding", href: "/shop?occasion=wedding" },
      { label: "Engagement", href: "/shop?occasion=engagement" },
      { label: "Anniversary", href: "/shop?occasion=anniversary" },
      { label: "Birthday", href: "/shop?occasion=birthday" },
      { label: "Valentine's Day", href: "/shop?occasion=valentines" },
      { label: "Festive Celebrations", href: "/shop?occasion=festive" },
      { label: "Everyday Wear", href: "/shop?occasion=everyday" },
      { label: "Gifts", href: "/gifting" },
    ],
  },
];

export const STORY_LINKS: NavLink[] = [
  { label: "About the Studio", href: "/pages/our-story", description: "The house, the philosophy, the people behind the bench." },
  { label: "Our Craftsmanship", href: "/pages/craftsmanship", description: "How each piece moves from sketch to finished form." },
  { label: "Materials & Care", href: "/pages/materials-and-care", description: "What we work in, and how to keep it beautiful." },
  { label: "Personalisation", href: "/collections/personalised", description: "Engraving, initials and made-to-order pieces." },
  { label: "Contact & Support", href: "/contact", description: "Speak with the studio directly." },
];

export const FOOTER_NAV = [
  {
    title: "Shop",
    links: [
      { label: "All Jewellery", href: "/shop" },
      { label: "New Arrivals", href: "/shop?sort=newest" },
      { label: "Best Sellers", href: "/shop?sort=best-selling" },
      { label: "Collections", href: "/collections" },
      { label: "Gifting", href: "/gifting" },
    ],
  },
  {
    title: "The House",
    links: [
      { label: "Our Story", href: "/pages/our-story" },
      { label: "Craftsmanship", href: "/pages/craftsmanship" },
      { label: "Materials & Care", href: "/pages/materials-and-care" },
      { label: "Journal", href: "/journal" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Client Care",
    links: [
      { label: "Shipping & Returns", href: "/pages/shipping-and-returns" },
      { label: "Jewellery Care", href: "/pages/materials-and-care" },
      { label: "FAQs", href: "/faqs" },
      { label: "Privacy Policy", href: "/pages/privacy-policy" },
      { label: "Terms & Conditions", href: "/pages/terms" },
    ],
  },
];

export const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://www.instagram.com/asimsilverjewellery" },
];

export const ANNOUNCEMENTS = [
  "Complimentary shipping on orders above Rs 15,000",
  "Handcrafted in small batches — made to be kept",
  "Visit the studio on Instagram @asimsilverjewellery",
];
