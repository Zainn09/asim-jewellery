import { loadStore } from "@/lib/db";
import { saveCollection } from "@/lib/admin/actions";
import { Notice } from "@/components/admin/notice";

export const dynamic = "force-dynamic";

export default async function AdminCollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const store = await loadStore();

  return (
    <div>
      <div className="mb-6">
        <p className="eyebrow mb-2 text-[var(--accent)]">Merchandising</p>
        <h1 className="display-lg">Collections</h1>
        <p className="mt-2 max-w-[60ch] text-[0.84rem] leading-relaxed text-[var(--muted)]">
          Collections drive the homepage grid, the mega menu and the collection pages. Piece counts are calculated from
          the live catalogue.
        </p>
      </div>

      {saved && <Notice tone="success">Collection saved.</Notice>}

      <div className="grid gap-4 xl:grid-cols-2">
        {store.collections
          .sort((a, b) => a.position - b.position)
          .map((collection) => {
            const count = store.products.filter((product) => product.collectionId === collection.id).length;
            return (
              <form
                key={collection.id}
                action={saveCollection}
                className="border p-4 sm:p-5"
                style={{ borderColor: "var(--line)", background: "var(--bg)" }}
              >
                <input type="hidden" name="id" value={collection.id} />
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-[family-name:var(--font-display)] text-xl">{collection.name}</h2>
                    <p className="text-[0.66rem] text-[var(--muted)]">
                      {count} pieces · {collection.palette ?? "brand"} palette
                    </p>
                  </div>
                  <a href={`/collections/${collection.slug}`} target="_blank" className="link-line text-[0.58rem] text-[var(--accent)]">
                    View
                  </a>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Labeled label="Name">
                    <input name="name" defaultValue={collection.name} className="field" required />
                  </Labeled>
                  <Labeled label="Slug">
                    <input name="slug" defaultValue={collection.slug} className="field" />
                  </Labeled>
                </div>
                <Labeled label="Tagline">
                  <input name="tagline" defaultValue={collection.tagline} className="field" />
                </Labeled>
                <Labeled label="Description">
                  <textarea name="description" defaultValue={collection.description} rows={3} className="field resize-y" />
                </Labeled>

                {/* Arabic wording; blank falls back to the English above. */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <Labeled label="Name · العربية">
                    <input name="nameAr" defaultValue={collection.nameAr} dir="rtl" className="field" />
                  </Labeled>
                  <Labeled label="Tagline · العربية">
                    <input name="taglineAr" defaultValue={collection.taglineAr} dir="rtl" className="field" />
                  </Labeled>
                </div>
                <Labeled label="Description · العربية">
                  <textarea name="descriptionAr" defaultValue={collection.descriptionAr} dir="rtl" rows={3} className="field resize-y" />
                </Labeled>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Labeled label="Cover image path">
                    <input name="image" defaultValue={collection.image} placeholder="/media/hero-model.webp" className="field" />
                  </Labeled>
                  <Labeled label="Palette">
                    <select name="palette" defaultValue={collection.palette ?? "brand"} className="field">
                      <option value="brand">Brand (obsidian / ivory)</option>
                      <option value="burgundy">Burgundy, rose gold & pearl</option>
                      <option value="emerald">Emerald, gold & ivory</option>
                    </select>
                  </Labeled>
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-[0.78rem]">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="featured" defaultChecked={collection.featured} className="size-3.5 accent-[var(--accent)]" />
                    Featured on homepage
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="editorial" defaultChecked={collection.editorial} className="size-3.5 accent-[var(--accent)]" />
                    Editorial treatment
                  </label>
                </div>
                <button type="submit" className="btn btn-solid btn-sm mt-4">
                  Save collection
                </button>
              </form>
            );
          })}
      </div>

      <form action={saveCollection} className="mt-6 border p-5" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
        <h2 className="mb-3 text-[0.66rem] uppercase tracking-[0.18em] text-[var(--muted)]">Add a collection</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input name="name" placeholder="Collection name" className="field" required />
          <input name="tagline" placeholder="Tagline" className="field" />
          <input name="description" placeholder="Short description" className="field" />
        </div>
        <button type="submit" className="btn btn-ghost btn-sm mt-3">
          Create collection
        </button>
      </form>
    </div>
  );
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-3">
      <span className="field-label">{label}</span>
      {children}
    </div>
  );
}
