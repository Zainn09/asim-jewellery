import sharp, { type Metadata } from "sharp";
import { formatBytes } from "./format";

export { formatBytes, totalBytes } from "./format";

/**
 * Image intake for the studio console.
 *
 * Phone cameras produce 4–12 MB JPEGs. Uploading those untouched would fill a
 * database quickly and slow every page that shows a product, so every file is
 * normalised on the server before it is stored:
 *
 *   • resized to fit a bounded box (never upscaled)
 *   • re-encoded to WebP at a deliberate quality
 *   • flattened onto white when it carries transparency, because WebP artefacts
 *     around cut-out jewellery are worse than a clean white ground
 *   • metadata stripped, which also removes GPS coordinates from photos
 *
 * The result is one stored size per image instead of a responsive ladder. That
 * is the trade this build makes: predictable storage, with the browser scaling
 * a bounded image rather than a server storing three copies of it.
 */

/** Max stored edge, in pixels. 1200 is enough for a full-width product zoom. */
export const MAX_EDGE = 1200;
export const WEBP_QUALITY = 82;
/** Hard ceiling on an incoming file, enforced before any decoding. */
export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
export const ACCEPTED_INPUT = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"] as const;

export interface PreparedImage {
  dataUrl: string;
  mimeType: "image/webp";
  bytes: number;
  width: number;
  height: number;
  sourceWidth: number;
  sourceHeight: number;
  /** 0–1, used by the console to show how much the resize saved. */
  savingRatio: number;
}

export class ImageRejected extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageRejected";
  }
}

/**
 * Decode, orient, resize and re-encode a single upload.
 * Throws ImageRejected with a customer-readable message on bad input.
 */
export async function prepareImage(input: Buffer, declaredType: string): Promise<PreparedImage> {
  if (!input.byteLength) {
    throw new ImageRejected("That file is empty.");
  }
  if (input.byteLength > MAX_UPLOAD_BYTES) {
    throw new ImageRejected(
      `That image is ${formatBytes(input.byteLength)}. The limit is ${formatBytes(MAX_UPLOAD_BYTES)} — resize it or export a smaller copy.`,
    );
  }
  if (!ACCEPTED_INPUT.includes(declaredType as (typeof ACCEPTED_INPUT)[number])) {
    throw new ImageRejected("Use a JPEG, PNG, WebP, AVIF or GIF image.");
  }

  let pipeline = sharp(input, { failOn: "none" }).rotate();

  let metadata: Metadata;
  try {
    metadata = await pipeline.metadata();
  } catch {
    throw new ImageRejected("That file could not be read as an image.");
  }
  if (!metadata.width || !metadata.height) {
    throw new ImageRejected("That image has no readable dimensions.");
  }

  const sourceWidth = metadata.width;
  const sourceHeight = metadata.height;
  const hasAlpha = Boolean(metadata.hasAlpha);

  // Only ever shrink: enlarging a small photo wastes bytes for no detail.
  const needsResize = Math.max(sourceWidth, sourceHeight) > MAX_EDGE;
  if (needsResize) {
    pipeline = pipeline.resize({
      width: sourceWidth >= sourceHeight ? MAX_EDGE : undefined,
      height: sourceHeight > sourceWidth ? MAX_EDGE : undefined,
      fit: "inside",
      withoutEnlargement: true,
    });
  }

  if (hasAlpha) pipeline = pipeline.flatten({ background: "#ffffff" });

  const encoded = await pipeline
    .webp({ quality: WEBP_QUALITY, effort: 4, smartSubsample: true })
    .toBuffer({ resolveWithObject: true });

  const bytes = encoded.data.byteLength;
  const savingRatio = input.byteLength > 0 ? Math.max(0, 1 - bytes / input.byteLength) : 0;

  return {
    dataUrl: `data:image/webp;base64,${encoded.data.toString("base64")}`,
    mimeType: "image/webp",
    bytes,
    width: encoded.info.width,
    height: encoded.info.height,
    sourceWidth,
    sourceHeight,
    savingRatio,
  };
}

