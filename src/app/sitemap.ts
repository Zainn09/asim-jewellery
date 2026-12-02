import type { MetadataRoute } from "next";
import { loadStore, publishedArticles, publishedProducts } from "@/lib/db";
import { EDITORIAL_PAGES } from "@/data/pages";

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const store = await loadStore();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, changeFrequency: "weekly", priority: 1, lastModified: now },
    { url: `${BASE}/shop`, changeFrequency: "daily", priority: 0.9, lastModified: now },
    { url: `${BASE}/collections`, changeFrequency: "weekly", priority: 0.8, lastModified: now },
    { url: `${BASE}/journal`, changeFrequency: "weekly", priority: 0.7, lastModified: now },
    { url: `${BASE}/gifting`, changeFrequency: "monthly", priority: 0.7, lastModified: now },
    { url: `${BASE}/faqs`, changeFrequency: "monthly", priority: 0.5, lastModified: now },
    { url: `${BASE}/contact`, changeFrequency: "yearly", priority: 0.5, lastModified: now },
    { url: `${BASE}/account`, changeFrequency: "yearly", priority: 0.3, lastModified: now },
  ];

  const products: MetadataRoute.Sitemap = publishedProducts(store).map((product) => ({
    url: `${BASE}/products/${product.slug}`,
    lastModified: new Date(product.updatedAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const collections: MetadataRoute.Sitemap = store.collections.map((collection) => ({
    url: `${BASE}/collections/${collection.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const articles: MetadataRoute.Sitemap = publishedArticles(store).map((article) => ({
    url: `${BASE}/journal/${article.slug}`,
    lastModified: new Date(article.updatedAt),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const pages: MetadataRoute.Sitemap = EDITORIAL_PAGES.map((page) => ({
    url: `${BASE}/pages/${page.slug}`,
    changeFrequency: "yearly",
    priority: 0.4,
  }));

  return [...staticRoutes, ...products, ...collections, ...articles, ...pages];
}
