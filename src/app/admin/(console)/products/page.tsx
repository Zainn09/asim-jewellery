import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { loadStore } from "@/lib/db";
import { toggleProductStatus } from "@/lib/admin/actions";
import { formatPrice } from "@/lib/utils";
import { Notice } from "@/components/admin/notice";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; saved?: string; deleted?: string }>;
}) {
  const { q = "", status = "", saved, deleted } = await searchParams;
  const store = await loadStore();

  const products = store.products
    .filter((product) => (status ? product.status === status : true))
    .filter((product) => (q ? product.name.toLowerCase().includes(q.toLowerCase()) : true))
    .sort((a, b) => a.position - b.position);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2 text-[var(--accent)]">Catalogue</p>
          <h1 className="display-lg">Products</h1>
          <p className="mt-2 text-[0.84rem] text-[var(--muted)]">
            {store.products.filter((product) => product.status === "PUBLISHED").length} published ·{" "}
            {store.products.filter((product) => product.status === "DRAFT").length} drafts
          </p>
        </div>
        <Link href="/admin/products/new" className="btn btn-solid btn-sm">
          <Plus className="size-3.5" />
          Add a piece
        </Link>
      </div>

      {saved && <Notice tone="success">Product saved and published to the storefront.</Notice>}
      {deleted && <Notice tone="error">Product deleted.</Notice>}

      <form className="mb-4 flex flex-wrap gap-2" action="/admin/products">
        <input name="q" defaultValue={q} placeholder="Search products…" className="field max-w-xs" />
        <select name="status" defaultValue={status} className="field max-w-[160px]">
          <option value="">All statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="ARCHIVED">Archived</option>
        </select>
        <button type="submit" className="btn btn-ghost btn-sm">
          Filter
        </button>
      </form>

      <div className="overflow-x-auto border" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
        <table className="w-full min-w-[760px] text-left text-[0.82rem]">
          <thead>
            <tr className="border-b text-[0.58rem] uppercase tracking-[0.16em] text-[var(--muted)]" style={{ borderColor: "var(--line)" }}>
              <th className="px-4 py-3 font-medium">Piece</th>
              <th className="px-3 py-3 font-medium">Category</th>
              <th className="px-3 py-3 font-medium">Price</th>
              <th className="px-3 py-3 font-medium">Stock</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const category = store.categories.find((item) => item.id === product.categoryId);
              return (
                <tr key={product.id} className="border-b last:border-0 hover:bg-[var(--surface)]" style={{ borderColor: "var(--line)" }}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={product.images[0]?.url} alt="" className="size-11 shrink-0 object-cover" width={44} height={44} />
                      <div className="min-w-0">
                        <Link href={`/admin/products/${product.id}`} className="block truncate font-medium hover:text-[var(--accent)]">
                          {product.name}
                        </Link>
                        <span className="text-[0.66rem] text-[var(--muted)]">{product.sku ?? "no sku"}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-[0.76rem] text-[var(--muted)]">{category?.name ?? "—"}</td>
                  <td className="px-3 py-3">{formatPrice(product.price)}</td>
                  <td className="px-3 py-3">
                    <span style={{ color: product.stock <= 2 ? "#b45b52" : "inherit" }}>{product.stock}</span>
                  </td>
                  <td className="px-3 py-3">
                    <span className="badge" style={product.status === "PUBLISHED" ? { borderColor: "var(--accent)", color: "var(--accent)" } : undefined}>
                      {product.status.toLowerCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <form action={toggleProductStatus}>
                        <input type="hidden" name="id" value={product.id} />
                        <button type="submit" className="text-[0.66rem] uppercase tracking-[0.1em] text-[var(--muted)] hover:text-[var(--accent)]">
                          {product.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                        </button>
                      </form>
                      <Link href={`/admin/products/${product.id}`} className="grid size-8 place-items-center border" style={{ borderColor: "var(--line)" }} aria-label={`Edit ${product.name}`}>
                        <Pencil className="size-3.5" strokeWidth={1.4} />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {products.length === 0 && (
          <p className="px-5 py-12 text-center text-[0.84rem] text-[var(--muted)]">No products match that filter.</p>
        )}
      </div>
    </div>
  );
}
