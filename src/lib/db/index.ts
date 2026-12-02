/**
 * Repository — the only place the app touches the store.
 * Pages never see the driver; they ask for shaped, already-filtered data.
 */

import { cache } from "react";
import { getDriver, emptyStore, COLLECTIONS } from "./store";
import type {
  Article,
  Campaign,
  Category,
  Collection,
  CollectionName,
  Faq,
  Product,
  Review,
  StoreShape,
} from "@/lib/store-types";

const DRIVER = () => getDriver();
const TTL_MS = process.env.NODE_ENV === "production" ? 5_000 : 1_000;

let memo: { data: StoreShape; at: number } | null = null;

export async function readStore(): Promise<StoreShape> {
  if (memo && Date.now() - memo.at < TTL_MS) return memo.data;
  const driver = DRIVER();
  let data: StoreShape;
  try {
    data = await driver.load();
  } catch (error) {
    const { describeDriverError } = await import("./store");
    throw new Error(describeDriverError(error, driver.kind));
  }
  memo = { data, at: Date.now() };
  return data;
}

/** Read + always get a fresh copy so callers cannot mutate the cache. */
export const loadStore = cache(async (): Promise<StoreShape> => {
  return structuredClone(await readStore());
});

export async function mutateStore<T>(
  fn: (store: StoreShape) => T | Promise<T>,
): Promise<T> {
  const store = structuredClone(await readStore());
  const result = await fn(store);
  await DRIVER().save(store);
  memo = { data: store, at: Date.now() };
  return result;
}

export async function storeInfo() {
  const driver = DRIVER();
  return {
    kind: driver.kind,
    description: await driver.describe(),
  };
}

export function newId(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

export function nowIso() {
  return new Date().toISOString();
}

/* ── catalogue queries ─────────────────────────────────────────── */

export interface ProductQuery {
  category?: string[];
  collection?: string[];
  material?: string[];
  gemstone?: string[];
  colour?: string[];
  occasion?: string[];
  minPrice?: number;
  maxPrice?: number;
  availability?: "in-stock" | "made-to-order" | "all";
  badges?: string[];
  q?: string;
  sort?: "featured" | "newest" | "price-asc" | "price-desc" | "best-selling";
  page?: number;
  perPage?: number;
}

export interface ProductFacets {
  categories: { slug: string; name: string; count: number }[];
  collections: { slug: string; name: string; count: number }[];
  materials: { value: string; count: number }[];
  gemstones: { value: string; count: number }[];
  colours: { value: string; count: number }[];
  occasions: { value: string; count: number }[];
  priceRange: { min: number; max: number };
  badges: { value: string; count: number }[];
  total: number;
}

export interface ProductListResult {
  items: Product[];
  total: number;
  page: number;
  perPage: number;
  pages: number;
  facets: ProductFacets;
}

export function publishedProducts(store: StoreShape): Product[] {
  return store.products.filter((p) => p.status === "PUBLISHED");
}

export function hydrateProduct(store: StoreShape, product: Product) {
  const category = store.categories.find((c) => c.id === product.categoryId);
  const collection = store.collections.find((c) => c.id === product.collectionId);
  return { ...product, category, collection };
}

export type HydratedProduct = ReturnType<typeof hydrateProduct>;

export function productReviews(store: StoreShape, productId: string): Review[] {
  return store.reviews
    .filter((r) => r.productId === productId)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function matchesQuery(product: Product, store: StoreShape, query: ProductQuery) {
  const category = store.categories.find((c) => c.id === product.categoryId);
  const collection = store.collections.find((c) => c.id === product.collectionId);

  if (query.category?.length && !query.category.includes(category?.slug ?? "")) return false;
  if (query.collection?.length && !query.collection.includes(collection?.slug ?? "")) return false;
  if (query.material?.length && !query.material.includes(product.material ?? "")) return false;
  if (query.gemstone?.length && !query.gemstone.includes(product.gemstone ?? "")) return false;
  if (query.colour?.length && !query.colour.includes(product.colour ?? "")) return false;
  if (query.occasion?.length && !query.occasion.includes(product.occasion ?? "")) return false;
  if (query.badges?.length) {
    const matchingBadge = query.badges.some((badge) =>
      badge === "new" ? product.isNew : badge === "best" ? product.bestSeller : product.badge === badge,
    );
    if (!matchingBadge) return false;
  }
  if (query.minPrice != null && product.price < query.minPrice) return false;
  if (query.maxPrice != null && product.price > query.maxPrice) return false;
  if (query.availability === "in-stock" && product.stock <= 0) return false;
  if (query.availability === "made-to-order" && product.stock > 0) return false;
  if (query.q) {
    const haystack = [
      product.name,
      product.subtitle,
      product.description,
      product.material,
      product.gemstone,
      product.occasion,
      product.colour,
      category?.name,
      collection?.name,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(query.q.toLowerCase().trim())) return false;
  }
  return true;
}

export function sortProducts(items: Product[], sort: ProductQuery["sort"]) {
  const list = [...items];
  switch (sort) {
    case "newest":
      return list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    case "price-asc":
      return list.sort((a, b) => a.price - b.price);
    case "price-desc":
      return list.sort((a, b) => b.price - a.price);
    case "best-selling":
      return list.sort((a, b) => b.salesCount - a.salesCount);
    default:
      return list.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) || a.position - b.position,
      );
  }
}

function countBy<T>(items: T[], key: (item: T) => string | undefined) {
  const map = new Map<string, number>();
  for (const item of items) {
    const value = key(item);
    if (!value) continue;
    map.set(value, (map.get(value) ?? 0) + 1);
  }
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([value, count]) => ({ value, count }));
}

export function listProducts(store: StoreShape, query: ProductQuery = {}): ProductListResult {
  const all = publishedProducts(store);
  const perPage = query.perPage ?? 12;
  const page = Math.max(1, query.page ?? 1);

  // Facets describe the whole catalogue so the shopper can see what exists,
  // while counts reflect the currently filtered set for each facet group.
  const filtered = all.filter((p) => matchesQuery(p, store, query));
  const base = all.filter((p) => {
    const { category, collection, material, gemstone, colour, occasion, badges, minPrice, maxPrice, availability, q } = query;
    return matchesQuery(p, store, { category, collection, material, gemstone, colour, occasion, badges, minPrice, maxPrice, availability, q });
  });

  const facets: ProductFacets = {
    categories: store.categories
      .map((category) => ({
        slug: category.slug,
        name: category.name,
        count: base.filter((p) => p.categoryId === category.id).length,
      }))
      .filter((c) => c.count > 0),
    collections: store.collections
      .map((collection) => ({
        slug: collection.slug,
        name: collection.name,
        count: base.filter((p) => p.collectionId === collection.id).length,
      }))
      .filter((c) => c.count > 0),
    materials: countBy(base, (p) => p.material).map(({ value, count }) => ({ value, count })),
    gemstones: countBy(base, (p) => p.gemstone).map(({ value, count }) => ({ value, count })),
    colours: countBy(base, (p) => p.colour).map(({ value, count }) => ({ value, count })),
    occasions: countBy(base, (p) => p.occasion).map(({ value, count }) => ({ value, count })),
    badges: [
      { value: "new", label: "New in", count: base.filter((p) => p.isNew).length },
      { value: "best", label: "Best sellers", count: base.filter((p) => p.bestSeller).length },
    ]
      .filter((b) => b.count > 0)
      .map((b) => ({ value: b.value, count: b.count })),
    priceRange: {
      min: all.length ? Math.min(...all.map((p) => p.price)) : 0,
      max: all.length ? Math.max(...all.map((p) => p.price)) : 0,
    },
    total: all.length,
  };

  const sorted = sortProducts(filtered, query.sort);
  const items = sorted.slice((page - 1) * perPage, page * perPage);

  return {
    items,
    total: sorted.length,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(sorted.length / perPage)),
    facets,
  };
}

/* ── shape helpers ─────────────────────────────────────────────── */
export function productsInCollection(store: StoreShape, collectionSlug: string, limit = 8) {
  const collection = store.collections.find((c) => c.slug === collectionSlug);
  if (!collection) return [];
  return sortProducts(
    publishedProducts(store).filter((p) => p.collectionId === collection.id),
    "featured",
  ).slice(0, limit);
}

export function productsInCategory(store: StoreShape, categorySlug: string, limit = 8) {
  const category = store.categories.find((c) => c.slug === categorySlug);
  if (!category) return [];
  return sortProducts(
    publishedProducts(store).filter((p) => p.categoryId === category.id),
    "featured",
  ).slice(0, limit);
}

export function findProduct(store: StoreShape, slug: string) {
  return publishedProducts(store).find((p) => p.slug === slug);
}

export function relatedProducts(store: StoreShape, product: Product, limit = 4) {
  const pool = publishedProducts(store).filter((p) => p.id !== product.id);
  const scored = pool.map((p) => {
    let score = 0;
    if (p.collectionId && p.collectionId === product.collectionId) score += 3;
    if (p.categoryId && p.categoryId === product.categoryId) score += 2;
    if (p.material && p.material === product.material) score += 1;
    if (p.gemstone && p.gemstone === product.gemstone) score += 1;
    if (p.occasion && p.occasion === product.occasion) score += 1;
    return { product: p, score };
  });
  return scored
    .sort((a, b) => b.score - a.score || a.product.position - b.product.position)
    .slice(0, limit)
    .map((s) => s.product);
}

export function getCampaign(store: StoreShape, key: string): Campaign | undefined {
  return store.campaigns.find((c) => c.key === key && c.active);
}

export function publishedArticles(store: StoreShape): Article[] {
  return store.articles
    .filter((a) => a.status === "PUBLISHED")
    .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
}

export function featuredCategories(store: StoreShape): Category[] {
  return [...store.categories].sort((a, b) => a.position - b.position);
}

export function featuredCollections(store: StoreShape): Collection[] {
  return [...store.collections].sort((a, b) => a.position - b.position);
}

export function faqs(store: StoreShape, group?: string): Faq[] {
  return store.faqs
    .filter((f) => (group ? f.group === group : true))
    .sort((a, b) => a.position - b.position);
}

export function trashedCount(store: StoreShape) {
  return store.products.filter((p) => p.status === "ARCHIVED").length;
}

export { COLLECTIONS, emptyStore };
export type { CollectionName, StoreShape };
