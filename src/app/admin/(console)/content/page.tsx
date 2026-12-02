import { loadStore } from "@/lib/db";
import { saveCampaign } from "@/lib/admin/actions";
import { Notice } from "@/components/admin/notice";

export const dynamic = "force-dynamic";

export default async function AdminContentPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const store = await loadStore();

  return (
    <div>
      <div className="mb-6">
        <p className="eyebrow mb-2 text-[var(--accent)]">Content</p>
        <h1 className="display-lg">Homepage</h1>
        <p className="mt-2 max-w-[60ch] text-[0.84rem] leading-relaxed text-[var(--muted)]">
          Campaign slots appear on the storefront in the order they are used: hero at the top, gifting mid-page and the
          atelier section after merchandising.
        </p>
      </div>

      {saved && <Notice tone="success">Campaign saved and live.</Notice>}

      <div className="grid gap-4 xl:grid-cols-2">
        {store.campaigns.map((campaign) => (
          <form key={campaign.id} action={saveCampaign} className="border p-4 sm:p-5" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
            <input type="hidden" name="key" value={campaign.key} />
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[0.7rem] uppercase tracking-[0.18em] text-[var(--accent)]">{campaign.key} slot</h2>
              <label className="flex items-center gap-2 text-[0.7rem] text-[var(--muted)]">
                <input type="checkbox" name="active" defaultChecked={campaign.active} className="size-3.5 accent-[var(--accent)]" />
                Active
              </label>
            </div>
            {campaign.image && (
              <img src={campaign.image} alt="" className="mb-3 aspect-[16/7] w-full object-cover" />
            )}
            <div className="space-y-3">
              <label className="block">
                <span className="field-label">Eyebrow</span>
                <input name="eyebrow" defaultValue={campaign.eyebrow} className="field" />
              </label>
              <label className="block">
                <span className="field-label">Headline</span>
                <input name="title" defaultValue={campaign.title} className="field" />
              </label>
              <label className="block">
                <span className="field-label">Supporting copy</span>
                <textarea name="copy" defaultValue={campaign.copy} rows={2} className="field resize-y" />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="field-label">CTA label</span>
                  <input name="ctaLabel" defaultValue={campaign.ctaLabel} className="field" />
                </label>
                <label className="block">
                  <span className="field-label">CTA destination</span>
                  <input name="ctaHref" defaultValue={campaign.ctaHref} className="field" />
                </label>
              </div>
              <label className="block">
                <span className="field-label">Image path</span>
                <input name="image" defaultValue={campaign.image} className="field" placeholder="/media/…" />
              </label>
            </div>
            <button type="submit" className="btn btn-solid btn-sm mt-4">Save campaign</button>
          </form>
        ))}
      </div>
    </div>
  );
}
