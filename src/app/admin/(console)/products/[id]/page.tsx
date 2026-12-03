import { notFound } from "next/navigation";
import { loadStore } from "@/lib/db";
import { ProductForm } from "@/components/admin/product-form";
import { toMediaOption } from "@/lib/media/format";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = await loadStore();
  const product = store.products.find((item) => item.id === id);
  if (!product) notFound();

  return (
    <div>
      <div className="mb-6">
        <p className="eyebrow mb-2 text-[var(--accent)]">Catalogue</p>
        <h1 className="display-lg">{product.name}</h1>
        <p className="mt-2 text-[0.8rem] text-[var(--muted)]">
          {product.sku ?? "no sku"} · updated {new Date(product.updatedAt).toLocaleDateString("en-GB")}
        </p>
      </div>
      <ProductForm product={product} categories={store.categories} collections={store.collections} media={store.media.map(toMediaOption)} />
    </div>
  );
}
