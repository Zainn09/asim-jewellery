import Link from "next/link";
import { HardDrive, Images } from "lucide-react";
import { loadStore } from "@/lib/db";
import { formatBytes, totalBytes } from "@/lib/media/process";
import { deleteMedia, updateMediaAlt } from "@/lib/media/actions";
import { MediaUploader } from "@/components/admin/media-uploader";
import { CopyButton } from "@/components/admin/copy-button";
import { Notice } from "@/components/admin/notice";
import { mediaUrl } from "@/lib/media/url";

export const dynamic = "force-dynamic";

const LIBRARY_BUDGET = 40 * 1024 * 1024;

export default async function AdminMediaPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const store = await loadStore();
  const used = totalBytes(store.media);
  const percent = Math.min(100, Math.round((used / LIBRARY_BUDGET) * 100));

  // Which images are currently referenced by a product.
  const inUse = new Set<string>();
  for (const product of store.products) {
    for (const image of product.images) {
      const match = image.url.trim();
      if (match.startsWith("/api/media/")) inUse.add(match);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2 text-[var(--accent)]">Catalogue</p>
          <h1 className="display-lg">Images</h1>
          <p className="mt-2 text-[0.84rem] text-[var(--muted)]">
            {store.media.length} {store.media.length === 1 ? "image" : "images"} · {formatBytes(used)} stored
          </p>
        </div>
        <div className="min-w-[190px]">
          <div className="flex items-center justify-between text-[0.62rem] uppercase tracking-[0.14em] text-[var(--muted)]">
            <span className="flex items-center gap-1.5">
              <HardDrive className="size-3" /> Library
            </span>
            <span>{percent}%</span>
          </div>
          <div className="mt-1.5 h-1 w-full" style={{ background: "var(--line)" }}>
            <div
              className="h-full"
              style={{ width: `${percent}%`, background: percent > 85 ? "#b45b52" : "var(--accent)" }}
            />
          </div>
          <p className="mt-1 text-[0.6rem] text-[var(--muted)]">{formatBytes(LIBRARY_BUDGET)} budget</p>
        </div>
      </div>

      {saved && <Notice>Description saved.</Notice>}

      <MediaUploader />

      <section className="mt-6">
        <h2 className="mb-3 text-[0.66rem] uppercase tracking-[0.18em] text-[var(--muted)]">Library</h2>

        {store.media.length === 0 ? (
          <div className="border p-10 text-center" style={{ borderColor: "var(--line)" }}>
            <Images className="mx-auto size-7 text-[var(--accent)]" strokeWidth={1.2} />
            <p className="display-md mt-4">No images yet.</p>
            <p className="mx-auto mt-2 max-w-[38ch] text-[0.82rem] leading-relaxed text-[var(--muted)]">
              Upload from this device above. Each one is resized and converted before it is stored, so a phone photo
              costs kilobytes rather than megabytes.
            </p>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {store.media.map((asset) => {
              const href = mediaUrl(asset.id);
              const used = inUse.has(href);
              return (
                <li key={asset.id} className="border" style={{ borderColor: "var(--line)" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={href}
                    alt={asset.alt || asset.filename}
                    className="aspect-square w-full object-cover"
                    loading="lazy"
                  />
                  <div className="space-y-2 p-3">
                    <p className="truncate text-[0.76rem]" title={asset.filename}>
                      {asset.filename}
                    </p>
                    <p className="text-[0.62rem] text-[var(--muted)]">
                      {asset.width}×{asset.height} · {formatBytes(asset.bytes)} · WebP
                    </p>
                    {(asset.sourceWidth !== asset.width || asset.sourceHeight !== asset.height) && (
                      <p className="text-[0.6rem] text-[var(--accent)]">
                        from {asset.sourceWidth}×{asset.sourceHeight}
                      </p>
                    )}

                    <form action={updateMediaAlt} className="space-y-1.5">
                      <input type="hidden" name="id" value={asset.id} />
                      <label htmlFor={`alt-${asset.id}`} className="sr-only">
                        Alt text for {asset.filename}
                      </label>
                      <input
                        id={`alt-${asset.id}`}
                        name="alt"
                        defaultValue={asset.alt}
                        placeholder="Describe the image"
                        className="field py-1.5 text-[0.72rem]"
                      />
                      <button type="submit" className="link-line text-[0.6rem] uppercase tracking-[0.14em] text-[var(--accent)]">
                        Save description
                      </button>
                    </form>

                    <div className="flex items-center justify-between border-t pt-2" style={{ borderColor: "var(--line)" }}>
                      <CopyButton value={href} />
                      {used ? (
                        <span className="text-[0.58rem] uppercase tracking-[0.12em] text-[var(--muted)]">In use</span>
                      ) : (
                        <form action={deleteMedia}>
                          <input type="hidden" name="id" value={asset.id} />
                          <button type="submit" className="link-line text-[0.6rem] uppercase tracking-[0.14em] text-[#b45b52]">
                            Delete
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p className="mt-6 max-w-[70ch] text-[0.7rem] leading-relaxed text-[var(--muted)]">
        To attach an image to a product, copy its reference from{" "}
        <Link href="/admin/products" className="link-line text-[var(--accent)]">
          the product editor
        </Link>{" "}
        — the picker there lists this library. Deleting an image that a product still uses is blocked, so a live page
        can never break from a missing file.
      </p>
    </div>
  );
}
