import { cookies, headers } from "next/headers";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  isLocale,
  type Direction,
  type Locale,
  LOCALE_META,
} from "./config";

/**
 * Which language to serve.
 *
 * Precedence:
 *   1. an explicit choice, remembered in a cookie for a year
 *   2. the browser's Accept-Language — an Arabic-language visitor to an Oman
 *      shop should land on Arabic without hunting for a switcher
 *   3. English, the studio's own working language
 *
 * Reading Accept-Language is done here rather than with a redirect or a
 * `[locale]` path segment: both keep every URL canonical, which matters more
 * for a small catalogue than having /ar/ in the address bar, and neither
 * doubles the sitemap or splits SEO across two nearly-identical trees.
 */
export async function resolveLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const chosen = cookieStore.get(LOCALE_COOKIE)?.value;
  if (isLocale(chosen)) return chosen;

  const accept = (await headers()).get("accept-language");
  if (accept) {
    const ranked = accept
      .split(",")
      .map((part) => {
        const [tag, ...params] = part.trim().split(";");
        const q = params.find((p) => p.trim().startsWith("q="));
        return { tag: tag.toLowerCase(), weight: q ? Number(q.split("=")[1]) : 1 };
      })
      .filter((entry) => !Number.isNaN(entry.weight))
      .sort((a, b) => b.weight - a.weight);

    for (const { tag } of ranked) {
      if (tag.startsWith("ar")) return "ar";
      if (tag.startsWith("en")) return "en";
    }
  }

  return DEFAULT_LOCALE;
}

export async function getDirection(): Promise<Direction> {
  return LOCALE_META[await resolveLocale()].dir;
}
