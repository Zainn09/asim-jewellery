"use server";

import { revalidatePath } from "next/cache";
import { StoreReadOnlyError } from "@/lib/db/store";
import { loadStore, mutateStore, newId, nowIso } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { ImageRejected, formatBytes, prepareImage } from "./process";
import type { MediaAsset } from "@/lib/store-types";
import { mediaUrl } from "./url";

/** Per-upload ceiling on the stored binary, independent of the source size. */
const MAX_STORED_BYTES = 700 * 1024;
/** Refuse before the store gets unwieldy on the file driver. */
const MAX_LIBRARY_BYTES = 40 * 1024 * 1024;

export interface UploadResult {
  uploaded: MediaAsset[];
  errors: string[];
}

/**
 * Take images chosen in the browser, shrink and re-encode each one, and store
 * only the processed WebP. Sources are never persisted, so a 7 MB phone photo
 * leaves roughly 100 KB behind.
 */
export async function uploadImages(formData: FormData): Promise<UploadResult> {
  const session = await getSession();
  if (!session) return { uploaded: [], errors: ["Your session expired. Sign in again."] };

  const files = formData.getAll("files").filter((entry): entry is File => entry instanceof File);
  if (files.length === 0) return { uploaded: [], errors: [] };
  if (files.length > 8) return { uploaded: [], errors: ["Upload up to 8 images at a time."] };

  const store = await loadStore();
  const existingBytes = store.media.reduce((sum, asset) => sum + asset.bytes, 0);
  if (existingBytes >= MAX_LIBRARY_BYTES) {
    return {
      uploaded: [],
      errors: [
        `The image library is full (${formatBytes(existingBytes)} of ${formatBytes(MAX_LIBRARY_BYTES)}). Delete unused images first.`,
      ],
    };
  }

  const uploaded: MediaAsset[] = [];
  const errors: string[] = [];

  for (const file of files) {
    try {
      const buffer = Buffer.from(await file.arrayBuffer());
      const prepared = await prepareImage(buffer, file.type);

      if (prepared.bytes > MAX_STORED_BYTES) {
        errors.push(
          `${file.name}: still ${formatBytes(prepared.bytes)} after processing, which is over the ${formatBytes(MAX_STORED_BYTES)} limit.`,
        );
        continue;
      }

      uploaded.push({
        id: newId("med"),
        filename: file.name.replace(/\.[^.]+$/, "").slice(0, 80) || "upload",
        alt: "",
        dataUrl: prepared.dataUrl,
        mimeType: prepared.mimeType,
        bytes: prepared.bytes,
        width: prepared.width,
        height: prepared.height,
        sourceWidth: prepared.sourceWidth,
        sourceHeight: prepared.sourceHeight,
        createdAt: nowIso(),
      });
    } catch (error) {
      errors.push(`${file.name}: ${error instanceof ImageRejected ? error.message : "could not be processed."}`);
    }
  }

  if (uploaded.length) {
    try {
      await mutateStore((draft) => {
        draft.media.unshift(...uploaded);
      });
    } catch (error) {
      // The hosting filesystem is read-only (Vercel, most serverless targets).
      // Say so plainly rather than failing with an opaque action error.
      if (error instanceof StoreReadOnlyError) {
        return {
          uploaded: [],
          errors: [
            "This deployment cannot save new files — its storage is read-only. Connect a database (DB_DRIVER=pg or mongo) to keep uploads.",
          ],
        };
      }
      throw error;
    }
    revalidatePath("/admin/media");
    revalidatePath("/admin/products");
  }

  return { uploaded, errors };
}

export async function updateMediaAlt(formData: FormData) {
  const session = await getSession();
  if (!session) return;

  const id = String(formData.get("id") ?? "");
  const alt = String(formData.get("alt") ?? "").slice(0, 160);

  await guardReadOnly(() =>
    mutateStore((draft) => {
      const asset = draft.media.find((entry) => entry.id === id);
      if (!asset) return;
      asset.alt = alt;
      // Anything already using the image follows the corrected description.
      const href = mediaUrl(asset.id);
      for (const product of draft.products) {
        for (const image of product.images) {
          if (image.url.trim() === href && alt) image.alt = alt;
        }
      }
    }),
  );

  revalidatePath("/admin/media");
}

export async function deleteMedia(formData: FormData) {
  const session = await getSession();
  if (!session) return;

  const id = String(formData.get("id") ?? "");
  const store = await loadStore();
  const asset = store.media.find((entry) => entry.id === id);
  if (!asset) return;

  // Refuse to pull an image out from under a product that is using it.
  const href = mediaUrl(asset.id);
  const inUse = store.products.filter((product) =>
    product.images.some((image) => image.url.trim() === href),
  );
  if (inUse.length > 0) {
    revalidatePath("/admin/media");
    return;
  }

  await guardReadOnly(() =>
    mutateStore((draft) => {
      draft.media = draft.media.filter((entry) => entry.id !== id);
    }),
  );
  revalidatePath("/admin/media");
}

/** Read-only hosting should not throw an unhandled action error. */
async function guardReadOnly(run: () => Promise<unknown>) {
  try {
    await run();
  } catch (error) {
    if (!(error instanceof StoreReadOnlyError)) throw error;
  }
}
