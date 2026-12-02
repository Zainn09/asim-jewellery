import { loadStore } from "@/lib/db";
import { saveCategory } from "@/lib/admin/actions";
import { Notice } from "@/components/admin/notice";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const store = await loadStore();

  return (
    <div>
      <div className="mb-6">
        <p className="eyebrow mb-2 text-[var(--accent)]">Taxonomy</p>
        <h1 className="display-lg">Categories</h1>
        <p className="mt-2 max-w-[60ch] text-[0.84rem] leading-relaxed text-[var(--muted)]">
          Categories power the shop filters and the mega menu icons. Icon keys map to the line icon set used in navigation.
        </p>
      </div>

      {saved && <Notice tone="success">Category saved.</Notice>}

      <div className="grid gap-3 xl:grid-cols-2">
        {store.categories
          .slice()
          .sort((a, b) => a.position - b.position)
          .map((category) => {
            const count = store.products.filter((product) => product.categoryId === category.id).length;
            return (
              <form key={category.id} action={saveCategory} className="border p-4" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
                <input type="hidden" name="id" value={category.id} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="field-label" htmlFor={`name-${category.id}`}>Name</label>
                    <input id={`name-${category.id}`} name="name" defaultValue={category.name} className="field" required />
                  </div>
                  <div>
                    <label className="field-label" htmlFor={`slug-${category.id}`}>Slug</label>
                    <input id={`slug-${category.id}`} name="slug" defaultValue={category.slug} className="field" />
                  </div>
                  <div>
                    <label className="field-label" htmlFor={`tagline-${category.id}`}>Tagline</label>
                    <input id={`tagline-${category.id}`} name="tagline" defaultValue={category.tagline} className="field" />
                  </div>
                  <div>
                    <label className="field-label" htmlFor={`icon-${category.id}`}>Icon key</label>
                    <select id={`icon-${category.id}`} name="icon" defaultValue={category.icon ?? "circle"} className="field">
                      {["circle-dot", "link", "gem", "circle", "circle-ellipsis", "diamond", "layers", "sparkles"].map((icon) => (
                        <option key={icon} value={icon}>{icon}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[0.66rem] text-[var(--muted)]">{count} products</span>
                  <button type="submit" className="btn btn-ghost btn-sm">Save</button>
                </div>
              </form>
            );
          })}
      </div>

      <form action={saveCategory} className="mt-5 border p-4" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
        <h2 className="mb-3 text-[0.66rem] uppercase tracking-[0.18em] text-[var(--muted)]">Add a category</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input name="name" placeholder="Category name" className="field" required />
          <input name="tagline" placeholder="Tagline" className="field" />
          <input name="icon" placeholder="icon key" defaultValue="circle" className="field" />
        </div>
        <button type="submit" className="btn btn-ghost btn-sm mt-3">Create category</button>
      </form>
    </div>
  );
}
