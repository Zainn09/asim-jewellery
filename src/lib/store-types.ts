/**
 * Domain model for Asim Jewellery Studio.
 *
 * The same document shapes are stored by every persistence driver
 * (JSON file → PostgreSQL JSONB → MongoDB), so switching databases never
 * changes the application code.
 */

export type ID = string;

export interface AdminUser {
  id: ID;
  name: string;
  email: string;
  passwordHash: string;
  role: "ADMIN" | "EDITOR";
  createdAt: string;
}

export interface CustomerAddress {
  id: ID;
  label: string;
  name: string;
  line1: string;
  line2?: string;
  city: string;
  region?: string;
  postalCode?: string;
  country: string;
  phone?: string;
  isDefault?: boolean;
}

export interface Customer {
  id: ID;
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  addresses: CustomerAddress[];
  createdAt: string;
  updatedAt?: string;
}

export interface Category {
  id: ID;
  slug: string;
  name: string;
  tagline?: string;
  description?: string;
  image?: string;
  icon?: string;
  position: number;
  featured?: boolean;
}

export interface Collection {
  id: ID;
  slug: string;
  name: string;
  /** Arabic name; the storefront falls back to `name` when absent. */
  nameAr?: string;
  tagline?: string;
  taglineAr?: string;
  description?: string;
  descriptionAr?: string;
  image?: string;
  heroImage?: string;
  palette?: "brand" | "burgundy" | "emerald";
  position: number;
  featured?: boolean;
  editorial?: boolean;
}

export interface ProductImage {
  id: ID;
  url: string;
  alt: string;
  position: number;
}

/**
 * An uploaded image, stored once and referenced everywhere.
 *
 * The binary lives in the active driver (JSON store, Postgres or Mongo) as a
 * data URL, so a file-driver deployment needs no writable filesystem. Every
 * upload is normalised to a single bounded size at import, which is what keeps
 * storage predictable — see `prepareImage` in `src/lib/media/process.ts`.
 */
export interface MediaAsset {
  id: ID;
  filename: string;
  alt: string;
  /** Always a data URL: `data:image/webp;base64,...` */
  dataUrl: string;
  mimeType: string;
  /** Stored byte length, for the storage meter in the console. */
  bytes: number;
  width: number;
  height: number;
  /** Original dimensions, shown before/after the resize. */
  sourceWidth: number;
  sourceHeight: number;
  createdAt: string;
}

export interface Variant {
  id: ID;
  name: string;
  group: string;
  price?: number | null;
  stock: number;
}

export interface Product {
  id: ID;
  slug: string;
  name: string;
  subtitle?: string;
  description: string;
  story?: string;
  price: number;
  comparePrice?: number | null;
  sku?: string;
  material?: string;
  gemstone?: string;
  colour?: string;
  occasion?: string;
  dimensions?: string;
  weight?: string;
  care?: string;
  badge?: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  featured: boolean;
  isNew: boolean;
  bestSeller: boolean;
  salesCount: number;
  stock: number;
  position: number;
  categoryId: ID | null;
  collectionId: ID | null;
  images: ProductImage[];
  variants: Variant[];
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: ID;
  productId: ID;
  author: string;
  rating: number;
  title?: string;
  body: string;
  verified: boolean;
  createdAt: string;
}

export interface OrderItem {
  id: ID;
  productId: ID | null;
  name: string;
  variant?: string | null;
  image?: string | null;
  price: number;
  quantity: number;
}

export interface Order {
  id: ID;
  reference: string;
  status: "PENDING" | "CONFIRMED" | "PACKED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentStatus: "UNPAID" | "PAID" | "REFUNDED";
  paymentMethod: string;
  customerName: string;
  email: string;
  phone?: string;
  address: string;
  city: string;
  /** First-level division; Oman routes couriers by governorate. */
  governorate?: string;
  postalCode?: string;
  country: string;
  notes?: string;
  subtotal: number;
  shipping: number;
  total: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface Article {
  id: ID;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  image?: string;
  imageAlt?: string;
  readingTime: number;
  status: "DRAFT" | "PUBLISHED";
  featured: boolean;
  seoTitle?: string;
  seoDescription?: string;
  publishedAt: string;
  updatedAt: string;
}

export interface Enquiry {
  id: ID;
  name: string;
  email: string;
  subject: string;
  message: string;
  orderRef?: string;
  status: "NEW" | "REPLIED" | "CLOSED";
  createdAt: string;
}

export interface Subscriber {
  id: ID;
  email: string;
  source: string;
  subscribedAt: string;
}

/**
 * A merchandising banner. The `Ar` fields carry the Arabic wording; when one
 * is missing the storefront falls back to the English string rather than
 * showing a gap, so a half-translated campaign still reads properly.
 */
export interface Campaign {
  id: ID;
  key: string;
  eyebrow?: string;
  eyebrowAr?: string;
  title: string;
  titleAr?: string;
  copy?: string;
  copyAr?: string;
  ctaLabel?: string;
  ctaLabelAr?: string;
  ctaHref?: string;
  image?: string;
  active: boolean;
}

export interface Faq {
  id: ID;
  group: string;
  question: string;
  answer: string;
  position: number;
}

export interface Setting {
  key: string;
  value: string;
}

export interface StoreShape {
  admins: AdminUser[];
  customers: Customer[];
  categories: Category[];
  collections: Collection[];
  products: Product[];
  reviews: Review[];
  orders: Order[];
  articles: Article[];
  enquiries: Enquiry[];
  subscribers: Subscriber[];
  campaigns: Campaign[];
  faqs: Faq[];
  settings: Setting[];
  media: MediaAsset[];
}

export type CollectionName = keyof StoreShape;
