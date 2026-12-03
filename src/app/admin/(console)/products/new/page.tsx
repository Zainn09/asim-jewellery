import { loadStore } from "@/lib/db";
import { ProductForm } from "@/components/admin/product-form";
import { toMediaOption } from "@/lib/media/format";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const store = await loadStore();
  return (
    <div>
      <div className="mb-6">
        <p className="eyebrow mb-2 text-[var(--accent)]">Catalogue</p>
        <h1 className="display-lg">Add a piece</h1>
        <p className="mt-2 max-w-[56ch] text-[0.84rem] leading-relaxed text-[var(--muted)]">
          New pieces are saved as drafts first. Publish when the photography, copy and stock are ready.
        </p>
      </div>
      <ProductForm categories={store.categories} collections={store.collections} media={store.media.map(toMediaOption)} />
    </div>
  );
}
