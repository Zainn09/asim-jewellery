import type { Campaign } from "@/lib/store-types";
import type { Locale } from "./config";

/**
 * Campaign copy in the active language.
 *
 * Content (rather than interface strings) lives in the database so the studio
 * can word a banner without a deploy. Every translated field falls back to the
 * English original, which keeps the hero readable even if nobody has written
 * the Arabic yet — and makes the gap obvious enough to get fixed.
 */
export function campaignCopy(campaign: Campaign | undefined, locale: Locale) {
  const ar = locale === "ar";
  return {
    eyebrow: (ar && campaign?.eyebrowAr) || campaign?.eyebrow,
    title: (ar && campaign?.titleAr) || campaign?.title,
    copy: (ar && campaign?.copyAr) || campaign?.copy,
    ctaLabel: (ar && campaign?.ctaLabelAr) || campaign?.ctaLabel,
    ctaHref: campaign?.ctaHref,
    image: campaign?.image,
  };
}
