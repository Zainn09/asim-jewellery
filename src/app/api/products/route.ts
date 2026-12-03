import { NextResponse } from "next/server";
import { hydrateProduct, loadStore, publishedProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Lookup of published products by id — used by the wishlist page. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ids = (searchParams.get("ids") ?? "").split(",").filter(Boolean);
  if (ids.length === 0) return NextResponse.json({ items: [] });

  const store = await loadStore();
  const items = publishedProducts(store)
    .filter((product) => ids.includes(product.id))
    .map((product) => {
      const hydrated = hydrateProduct(store, product);
      return {
        id: hydrated.id,
        slug: hydrated.slug,
        name: hydrated.name,
        price: hydrated.price,
        image: hydrated.images[0]?.url ?? "",
        material: hydrated.material,
        stock: hydrated.stock,
      };
    });

  return NextResponse.json({ items });
}
