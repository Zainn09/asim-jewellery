"use client";

import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LOCALE_COOKIE, LOCALE_META, direction, isLocale, otherLocale, type Locale } from "./config";
import { createTranslator, type MessageKey, type Translate } from "./messages";
import { formatPrice, formatPriceExact, parseAmount } from "@/lib/currency";
import { formatDate } from "@/lib/utils";

interface I18nValue {
  locale: Locale;
  dir: "ltr" | "rtl";
  isRtl: boolean;
  /** Name of the active language, in that language. */
  label: string;
  /** The language a toggle would switch to. */
  other: { locale: Locale; label: string };
  t: Translate;
  /** Money in the active locale's digits and symbol. */
  price: (baisa: number) => string;
  priceExact: (baisa: number) => string;
  date: (input: string | Date) => string;
  /** True when rendering right-to-left, for the handful of places CSS can't cover. */
  setLocale: (next: Locale) => void;
}

const I18nContext = createContext<I18nValue | null>(null);

/**
 * Locale is resolved on the server and handed down, so the first paint is
 * already in the right language and direction — no flash of LTR English that
 * a client-side-only switcher would cause.
 */
export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const router = useRouter();

  const setLocale = useCallback(
    (next: Locale) => {
      if (!isLocale(next)) return;
      // A year, so the choice survives a normal browsing season without a
      // cookie banner being needed for a purely functional preference.
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
      const meta = LOCALE_META[next];
      document.documentElement.lang = meta.htmlLang;
      document.documentElement.dir = meta.dir;
      router.refresh();
    },
    [router],
  );

  const value = useMemo<I18nValue>(() => {
    const meta = LOCALE_META[locale];
    const next = otherLocale(locale);
    return {
      locale,
      dir: direction(locale),
      isRtl: direction(locale) === "rtl",
      label: meta.label,
      other: { locale: next, label: LOCALE_META[next].label },
      t: createTranslator(locale),
      price: (baisa: number) => formatPrice(baisa, locale),
      priceExact: (baisa: number) => formatPriceExact(baisa, locale),
      date: (input: string | Date) => formatDate(input, meta.intl),
      setLocale,
    };
  }, [locale, setLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used inside <I18nProvider>");
  return context;
}

/** Convenience for components that only need copy or money. */
export function useT(): Translate {
  return useI18n().t;
}

export type { MessageKey };
export { parseAmount };
