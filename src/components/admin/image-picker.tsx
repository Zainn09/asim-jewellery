"use client";

import { useState } from "react";
import { Check, ImagePlus, X } from "lucide-react";
import { formatBytes, type MediaOption } from "@/lib/media/format";
import { mediaUrl } from "@/lib/media/url";

/**
 * Attaches library images to a product.
 *
 * The textarea stays the source of truth so the existing save path keeps
 * working, but nobody has to type a path: picking an image appends
 * `url | alt` with a real description, and the list below shows what it will
 * look like.
 */
export function ImagePicker({
  assets,
  value,
  onChange,
}: {
  assets: MediaOption[];
  value: string;
  onChange: (next: string) => void;
}) {
  const [open, setOpen] = useState(false);

  const lines = value.split("\n").map((line) => line.trim()).filter(Boolean);
  const attachedUrls = new Set(lines.map((line) => line.split("|")[0].trim()));

  function toggle(asset: MediaOption) {
    // Products store the short media URL, never the base64 payload, so a page
    // of product cards stays small.
    const url = mediaUrl(asset.id);
    if (attachedUrls.has(url)) {
      onChange(lines.filter((line) => line.split("|")[0].trim() !== url).join("\n"));
      return;
    }
    if (lines.length >= 8) return;
    const alt = asset.alt || asset.filename.replace(/[-_]+/g, " ");
    onChange([...lines, `${url} | ${alt}`].join("\n"));
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="imageUrls" className="text-[0.66rem] uppercase tracking-[0.16em] text-[var(--muted)]">
          Images
        </label>
        <button type="button" onClick={() => setOpen((current) => !current)} className="link-line text-[0.64rem] uppercase tracking-[0.14em] text-[var(--accent)]">
          {open ? "Hide library" : `Choose from library (${assets.length})`}
        </button>
      </div>

      <textarea
        id="imageUrls"
        name="imageUrls"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={3}
        className="field mt-1.5 font-mono text-[0.68rem]"
        placeholder="/media/product-ring-840.webp | Silver ring with a pearl"
      />
      <p className="mt-1 text-[0.64rem] text-[var(--muted)]">
        One per line: <code>url | alt text</code>. Alt text describes the photograph for screen readers and search.
      </p>

      {lines.length > 0 && (
        <ul className="mt-2.5 flex flex-wrap gap-2">
          {lines.map((line, index) => {
            const [url, ...rest] = line.split("|");
            const alt = rest.join("|").trim();
            return (
              <li key={`${url}-${index}`} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url.trim()}
                  alt={alt || `Image ${index + 1}`}
                  className="size-16 border object-cover"
                  style={{ borderColor: "var(--line)" }}
                />
                <button
                  type="button"
                  onClick={() => onChange(lines.filter((_, i) => i !== index).join("\n"))}
                  aria-label={`Remove image ${index + 1}`}
                  className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-[var(--ink)] text-[var(--bg)]"
                >
                  <X className="size-3" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {open && (
        <div className="mt-3 border p-3" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          {assets.length === 0 ? (
            <div className="py-4 text-center">
              <ImagePlus className="mx-auto size-5 text-[var(--accent)]" strokeWidth={1.3} />
              <p className="mt-2 text-[0.74rem] text-[var(--muted)]">
                The library is empty. Add images from{" "}
                <a href="/admin/media" className="link-line text-[var(--accent)]">
                  Images
                </a>{" "}
                first.
              </p>
            </div>
          ) : (
            <ul className="grid max-h-[260px] grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-5">
              {assets.map((asset) => {
                const attached = attachedUrls.has(mediaUrl(asset.id));
                return (
                  <li key={asset.id}>
                    <button
                      type="button"
                      onClick={() => toggle(asset)}
                      aria-pressed={attached}
                      title={`${asset.filename} · ${formatBytes(asset.bytes)}`}
                      className="relative block w-full border transition-colors"
                      style={{ borderColor: attached ? "var(--accent)" : "var(--line)" }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={mediaUrl(asset.id)} alt={asset.alt || asset.filename} className="aspect-square w-full object-cover" loading="lazy" />
                      {attached && (
                        <span className="absolute right-1 top-1 grid size-4 place-items-center bg-[var(--accent)] text-white">
                          <Check className="size-2.5" strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
