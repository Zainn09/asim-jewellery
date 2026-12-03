"use client";

import { useRef, useState, useTransition } from "react";
import { ImagePlus, Loader2, Upload, X } from "lucide-react";
import { uploadImages } from "@/lib/media/actions";
import { formatBytes } from "@/lib/media/format";

interface Prepared {
  file: File;
  preview: string;
  /** What the browser will actually send after its own downscale. */
  outgoingBytes: number;
  originalBytes: number;
  note: string;
}

/** Camera photos are far larger than anything this store needs. */
const CLIENT_MAX_EDGE = 1600;

/**
 * Shrinks an image in the browser before it is uploaded.
 *
 * This is a courtesy to the network, not a security measure — the server
 * re-processes every byte regardless. It means a 7 MB phone photo uploads as
 * roughly 300 KB, which matters on a mobile connection.
 */
async function downscale(file: File): Promise<{ blob: Blob; note: string }> {
  if (!file.type.startsWith("image/")) return { blob: file, note: "not an image" };
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return { blob: file, note: "could not decode in browser" };

  const scale = Math.min(1, CLIENT_MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 400 * 1024) {
    bitmap.close();
    return { blob: file, note: "already small" };
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    return { blob: file, note: "canvas unavailable" };
  }
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((result) => resolve(result), "image/webp", 0.88),
  );
  if (!blob) return { blob: file, note: "browser could not re-encode" };

  const note = `resized ${bitmap.width}×${bitmap.height} → ${canvas.width}×${canvas.height}`;
  return { blob: blob.size < file.size ? blob : file, note };
}

export function MediaUploader({ onUploaded }: { onUploaded?: () => void }) {
  const [items, setItems] = useState<Prepared[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  async function accept(fileList: FileList | null) {
    if (!fileList?.length) return;
    setErrors([]);
    const next: Prepared[] = [];
    for (const file of Array.from(fileList).slice(0, 8)) {
      const { blob, note } = await downscale(file);
      next.push({
        file: new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" }),
        preview: URL.createObjectURL(blob),
        outgoingBytes: blob.size,
        originalBytes: file.size,
        note,
      });
    }
    setItems((current) => [...current, ...next].slice(0, 8));
  }

  function remove(index: number) {
    setItems((current) => current.filter((_, i) => i !== index));
  }

  function upload() {
    if (!items.length) return;
    const data = new FormData();
    for (const item of items) data.append("files", item.file);

    startTransition(async () => {
      const result = await uploadImages(data);
      setErrors(result.errors);
      if (result.uploaded.length) {
        setItems((current) => {
          // keep only the ones that failed
          return current.slice(result.uploaded.length);
        });
        onUploaded?.();
      }
    });
  }

  const totalOut = items.reduce((sum, item) => sum + item.outgoingBytes, 0);
  const totalIn = items.reduce((sum, item) => sum + item.originalBytes, 0);

  return (
    <section className="border p-4 sm:p-5" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[0.66rem] uppercase tracking-[0.18em] text-[var(--muted)]">Add images</h2>
        <p className="text-[0.66rem] text-[var(--muted)]">
          Shrunk to 1200px WebP on the server · max 12 MB per file
        </p>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          accept(event.dataTransfer.files);
        }}
        className="mt-3 flex flex-col items-center justify-center border border-dashed px-4 py-7 text-center transition-colors"
        style={{
          borderColor: dragging ? "var(--accent)" : "var(--line)",
          background: dragging ? "var(--accent-soft)" : "transparent",
        }}
      >
        <ImagePlus className="size-6 text-[var(--accent)]" strokeWidth={1.2} />
        <p className="mt-2.5 text-[0.8rem]">Drop images here, or</p>
        <button type="button" onClick={() => inputRef.current?.click()} className="btn btn-ghost btn-sm mt-2.5">
          Choose from this device
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          multiple
          className="sr-only"
          onChange={(event) => accept(event.target.files)}
        />
        <p className="mt-2 text-[0.62rem] text-[var(--muted)]">JPEG, PNG, WebP, AVIF or GIF · up to 8 at once</p>
      </div>

      {items.length > 0 && (
        <>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {items.map((item, index) => (
              <li key={`${item.file.name}-${index}`} className="relative border" style={{ borderColor: "var(--line)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.preview} alt={item.file.name} className="aspect-square w-full object-cover" />
                <button
                  type="button"
                  onClick={() => remove(index)}
                  aria-label={`Remove ${item.file.name}`}
                  className="absolute right-1 top-1 grid size-6 place-items-center bg-[var(--bg)]/90 text-[var(--ink)]"
                >
                  <X className="size-3" />
                </button>
                <div className="p-1.5">
                  <p className="truncate text-[0.6rem]">{item.file.name}</p>
                  <p className="text-[0.58rem] text-[var(--muted)]">
                    {formatBytes(item.originalBytes)} → {formatBytes(item.outgoingBytes)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[0.68rem] text-[var(--muted)]">
              {items.length} ready · {formatBytes(totalIn)} → {formatBytes(totalOut)} before upload
            </p>
            <button type="button" onClick={upload} disabled={pending} className="btn btn-solid btn-sm disabled:opacity-60">
              {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
              {pending ? "Processing" : "Process and save"}
            </button>
          </div>
        </>
      )}

      {errors.length > 0 && (
        <ul role="alert" className="mt-3 space-y-1 border px-3 py-2 text-[0.72rem]" style={{ borderColor: "#b45b52", color: "#b45b52" }}>
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
