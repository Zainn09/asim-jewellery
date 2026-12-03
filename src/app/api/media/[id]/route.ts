import { loadStore } from "@/lib/db";

/**
 * Serves an uploaded image.
 *
 * The response is immutable and effectively cached forever: an asset's bytes
 * never change once stored, because editing a description only rewrites `alt`.
 * Re-uploading produces a new id, so a stale cached body is never wrong.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = await loadStore();
  const asset = store.media.find((entry) => entry.id === id);

  if (!asset) {
    return new Response("Not found", { status: 404 });
  }

  const base64 = asset.dataUrl.slice(asset.dataUrl.indexOf(",") + 1);
  const bytes = Buffer.from(base64, "base64");

  return new Response(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "Content-Type": asset.mimeType || "image/webp",
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
