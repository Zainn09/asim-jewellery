/**
 * Pure byte formatting with no dependencies.
 *
 * Kept apart from `process.ts` because that module imports sharp, which must
 * never reach a client bundle — a client component importing it breaks the
 * build with "Can't resolve 'child_process'".
 */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function totalBytes(assets: { bytes: number }[]): number {
  return assets.reduce((sum, asset) => sum + asset.bytes, 0);
}

/**
 * The only part of a media asset a client component needs.
 *
 * Passing whole `MediaAsset` records across the server/client boundary would
 * serialise every base64 payload into the page — a library of fifty images
 * would add megabytes to the product editor before it rendered. The binary is
 * fetched from `/api/media/[id]` instead, so this stays a few hundred bytes.
 */
export interface MediaOption {
  id: string;
  filename: string;
  alt: string;
  bytes: number;
  width: number;
  height: number;
}

/** Strip an asset down to what the browser actually uses. */
export function toMediaOption(asset: {
  id: string;
  filename: string;
  alt: string;
  bytes: number;
  width: number;
  height: number;
}): MediaOption {
  return {
    id: asset.id,
    filename: asset.filename,
    alt: asset.alt,
    bytes: asset.bytes,
    width: asset.width,
    height: asset.height,
  };
}
