import { loadStore } from "@/lib/db";
import { deleteArticle, saveArticle } from "@/lib/admin/actions";
import { Notice } from "@/components/admin/notice";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const CATEGORIES = ["Styling Guides", "Jewellery Care", "Collection Stories", "Gemstone Stories", "Craftsmanship", "Gift Guides", "Studio Notes"];

export default async function AdminJournalPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string; error?: string }>;
}) {
  const { saved, deleted, error } = await searchParams;
  const store = await loadStore();

  return (
    <div>
      <div className="mb-6">
        <p className="eyebrow mb-2 text-[var(--accent)]">Content</p>
        <h1 className="display-lg">Journal</h1>
        <p className="mt-2 max-w-[60ch] text-[0.84rem] leading-relaxed text-[var(--muted)]">
          Articles are CMS records: each has its own URL, SEO fields, a featured image with alt text and a publication
          state. Only published articles appear on the storefront.
        </p>
      </div>

      {saved && <Notice tone="success">Article saved.</Notice>}
      {deleted && <Notice tone="error">Article deleted.</Notice>}
      {error && <Notice tone="error">{error}</Notice>}

      <div className="space-y-6">
        {store.articles.map((article) => (
          <form key={article.id} action={saveArticle} className="border p-4 sm:p-5" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
            <input type="hidden" name="id" value={article.id} />
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[0.6rem] uppercase tracking-[0.16em] text-[var(--muted)]">
                  {article.status.toLowerCase()} · {formatDate(article.publishedAt)}
                </p>
              </div>
              <a href={`/journal/${article.slug}`} target="_blank" className="link-line text-[0.58rem] text-[var(--accent)]">
                View live
              </a>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="field-label">Title</span>
                <input name="title" defaultValue={article.title} className="field" required />
              </label>
              <label className="block">
                <span className="field-label">Slug</span>
                <input name="slug" defaultValue={article.slug} className="field" />
              </label>
              <label className="block">
                <span className="field-label">Category</span>
                <select name="category" defaultValue={article.category} className="field">
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="field-label">Reading time (minutes)</span>
                <input name="readingTime" type="number" min={1} max={30} defaultValue={article.readingTime} className="field" />
              </label>
            </div>
            <label className="mt-3 block">
              <span className="field-label">Excerpt</span>
              <textarea name="excerpt" defaultValue={article.excerpt} rows={2} className="field resize-y" />
            </label>
            <label className="mt-3 block">
              <span className="field-label">Body — use ## for headings and a blank line between paragraphs</span>
              <textarea name="content" defaultValue={article.content} rows={8} className="field resize-y font-mono text-[0.78rem]" required />
            </label>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="field-label">Featured image path</span>
                <input name="image" defaultValue={article.image} className="field" />
              </label>
              <label className="block">
                <span className="field-label">Image alt text</span>
                <input name="imageAlt" defaultValue={article.imageAlt} className="field" />
              </label>
              <label className="block">
                <span className="field-label">SEO title</span>
                <input name="seoTitle" defaultValue={article.seoTitle} className="field" />
              </label>
              <label className="block">
                <span className="field-label">SEO description</span>
                <input name="seoDescription" defaultValue={article.seoDescription} className="field" />
              </label>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <label className="block">
                <span className="field-label">Status</span>
                <select name="status" defaultValue={article.status} className="field">
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                </select>
              </label>
              <label className="mt-5 flex items-center gap-2 text-[0.78rem]">
                <input type="checkbox" name="featured" defaultChecked={article.featured} className="size-3.5 accent-[var(--accent)]" />
                Feature on journal page
              </label>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="submit" className="btn btn-solid btn-sm">Save article</button>
            </div>
          </form>
        ))}
      </div>

      <details className="mt-6 border p-4" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
        <summary className="cursor-pointer text-[0.7rem] uppercase tracking-[0.16em] text-[var(--accent)]">Write a new article</summary>
        <form action={saveArticle} className="mt-4 space-y-3">
          <input name="title" placeholder="Article title" className="field" required />
          <input name="excerpt" placeholder="Short excerpt" className="field" />
          <textarea name="content" placeholder="Body — ## for headings" rows={6} className="field font-mono text-[0.78rem]" required />
          <div className="grid gap-3 sm:grid-cols-3">
            <select name="category" className="field">
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            <select name="status" className="field" defaultValue="DRAFT">
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
            </select>
            <input name="image" placeholder="/media/…" className="field" />
          </div>
          <button type="submit" className="btn btn-ghost btn-sm">Create article</button>
        </form>
      </details>

      <div className="mt-6 flex flex-wrap gap-2">
        {store.articles.map((article) => (
          <form key={`del-${article.id}`} action={deleteArticle}>
            <input type="hidden" name="id" value={article.id} />
            <button type="submit" className="text-[0.62rem] uppercase tracking-[0.12em] text-[#b45b52] hover:underline">
              Delete “{article.title.slice(0, 34)}…”
            </button>
          </form>
        ))}
      </div>
    </div>
  );
}
