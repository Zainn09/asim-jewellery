/**
 * The two languages the store speaks.
 *
 * Oman's commercial default is Arabic with English as the working second
 * language, so both are first-class here: not a translation bolted on, but two
 * equal catalogues of copy with Arabic mirrored right-to-left.
 */
export const LOCALES = ["en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "ajs.locale";

export type Direction = "ltr" | "rtl";

export interface LocaleMeta {
  code: Locale;
  /** Name in the language itself, as a switcher should show it. */
  label: string;
  englishLabel: string;
  dir: Direction;
  /** Used for Intl formatting, so dates and numbers match the language. */
  intl: string;
  /** Shown in `<html lang>`, which Arabic readers' software depends on. */
  htmlLang: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: { code: "en", label: "English", englishLabel: "English", dir: "ltr", intl: "en-OM", htmlLang: "en-OM" },
  ar: { code: "ar", label: "العربية", englishLabel: "Arabic", dir: "rtl", intl: "ar-OM", htmlLang: "ar-OM" },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function direction(locale: Locale): Direction {
  return LOCALE_META[locale].dir;
}

/** The other language, for a one-click toggle. */
export function otherLocale(locale: Locale): Locale {
  return locale === "ar" ? "en" : "ar";
}
