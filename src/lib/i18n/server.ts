import { resolveLocale } from "./locale";
import { LOCALE_META, direction, type Locale } from "./config";
import { createTranslator, type Translate } from "./messages";
import { formatPrice, formatPriceExact } from "@/lib/currency";
import { formatDate } from "@/lib/utils";

export interface ServerI18n {
  locale: Locale;
  dir: "ltr" | "rtl";
  isRtl: boolean;
  t: Translate;
  price: (baisa: number) => string;
  priceExact: (baisa: number) => string;
  date: (input: string | Date) => string;
  /** Pick the Arabic variant of a pair, when one exists. */
  choose: (english: string, arabic: string) => string;
}

/**
 * Locale plumbing for server components.
 *
 * Client components read the same values from context; this exists so a page
 * does not have to become a client component purely to print a price in the
 * right digits.
 */
export async function getI18n(): Promise<ServerI18n> {
  const locale = await resolveLocale();
  const meta = LOCALE_META[locale];
  return {
    locale,
    dir: direction(locale),
    isRtl: direction(locale) === "rtl",
    t: createTranslator(locale),
    price: (baisa: number) => formatPrice(baisa, locale),
    priceExact: (baisa: number) => formatPriceExact(baisa, locale),
    date: (input: string | Date) => formatDate(input, meta.intl),
    choose: (english: string, arabic: string) => (locale === "ar" ? arabic : english),
  };
}
