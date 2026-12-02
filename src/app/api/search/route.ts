import { NextResponse } from "next/server";
import { loadStore, publishedProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Predictive search. Returns products first, then collections and categories,
 * all limited so the panel stays fast on a phone connection.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();

  if (query.length < 2) {
    return NextResponse.json({ hits: [] });
  }

  const store = await loadStore();
  const products = publishedProducts(store);

  const hits = [] as Array<{
    type: "product" | "collection" | "category";
    title: string;
    subtitle?: string;
    href: string;
    image?: string;
    price?: number;
    score: number;
  }>;

  for (const product of products) {
    const category = store.categories.find((c) => c.id === product.categoryId);
    const collection = store.collections.find((c) => c.id === product.collectionId);
    const haystack = [
      product.name,
      product.subtitle,
      product.description,
      product.material,
      product.gemstone,
      product.colour,
      product.occasion,
      category?.name,
      collection?.name,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (!haystack.includes(query)) continue;
    const nameMatch = product.name.toLowerCase().includes(query);
    hits.push({
      type: "product",
      title: product.name,
      subtitle: [category?.name, product.material].filter(Boolean).join(" · "),
      href: `/products/${product.slug}`,
      image: product.images[0]?.url,
      price: product.price,
      score: nameMatch ? 10 : 4,
    });
  }

  for (const collection of store.collections) {
    const haystack = [collection.name, collection.tagline, collection.description]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (haystack.includes(query)) {
      hits.push({
        type: "collection",
        title: collection.name,
        href: `/collections/${collection.slug}`,
        score: 6,
      });
    }
  }

  for (const category of store.categories) {
    const haystack = [category.name, category.tagline].filter(Boolean).join(" ").toLowerCase();
    if (haystack.includes(query)) {
      hits.push({
        type: "category",
        title: category.name,
        href: `/shop?category=${category.slug}`,
        score: 5,
      });
    }
  }

  const sorted = hits
    .sort((a, b) => b.score - a.score)
    .slice(0, 9)
    .map(({ score, ...hit }) => hit);

  return NextResponse.json({ hits: sorted });
}
