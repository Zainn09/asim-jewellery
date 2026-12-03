/**
 * Public URLs for uploaded images.
 *
 * Stored assets hold their binary as a data URL, but nothing outside the media
 * collection should ever see that string. A product card referencing a data URL
 * would inline a couple of hundred kilobytes of base64 into the HTML — on a
 * grid of twelve that is megabytes of markup.
 *
 * Instead every asset gets a short, cacheable URL served by
 * `/api/media/[id]`: the document stays tiny and the browser keeps the image.
 */
export const MEDIA_ROUTE = "/api/media";

export function mediaUrl(id: string): string {
  return `${MEDIA_ROUTE}/${id}`;
}

/** `id` when `url` points at the media route, otherwise null. */
export function mediaIdFromUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed.startsWith(`${MEDIA_ROUTE}/`)) return null;
  const id = trimmed.slice(MEDIA_ROUTE.length + 1).split(/[?#]/)[0];
  return /^med_[A-Za-z0-9]+$/.test(id) ? id : null;
}

/** True for a stored binary rather than a file in /public/media. */
export function isDataUrl(url: string): boolean {
  return url.startsWith("data:");
}
