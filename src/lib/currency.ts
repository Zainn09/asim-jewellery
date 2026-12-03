/**
 * The store trades in Omani rials.
 *
 * A rial divides into 1000 baisa, so every amount here has three decimals and
 * rounding to whole numbers would visibly lose money. Prices are stored as
 * integers in baisa — 12.500 OMR is 12500 — which keeps arithmetic exact and
 * matches how the catalogue was previously kept in whole rupees.
 */

/** Currency the catalogue is priced in. */
export const CURRENCY = "OMR" as const;

/** Baisa in one rial. */
export const SUBUNITS = 1000;

/**
 * What a rupee of the old catalogue is worth in baisa.
 *
 * The original launch prices were set in Pakistani rupees. Oman is roughly
 * one-and-a-half times Pakistan on purchasing power, so no straight exchange
 * rate produces a credible shelf price — the catalogue sits about 1.15x above
 * what the bare rate implies. Change this one number to re-price everything;
 * it is applied by scripts/convert-currency.mjs, not at render time, because a
 * rate that moves should not silently rewrite historic order totals.
 */
export const PKR_TO_BAISA = 1.5;

function formatter(locale: string) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: CURRENCY,
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
    currencyDisplay: "narrowSymbol",
  });
}

const EN = formatter("en-OM");
const AR = formatter("ar-OM");

/**
 * Format an amount held in baisa.
 *
 * English shows `12.500 OMR`; Arabic shows the same figure with Arabic-Indic
 * digits and the local symbol. Pass the active locale so a cart total in
 * Arabic does not suddenly display Latin numerals.
 */
export function formatPrice(baisa: number, locale: string = "en"): string {
  const amount = (Number.isFinite(baisa) ? baisa : 0) / SUBUNITS;
  return (locale.startsWith("ar") ? AR : EN).format(amount);
}

/** A price with the code spelled out, for the rare place ambiguity matters. */
export function formatPriceExact(baisa: number, locale: string = "en"): string {
  const amount = (Number.isFinite(baisa) ? baisa : 0) / SUBUNITS;
  return new Intl.NumberFormat(locale.startsWith("ar") ? "ar-OM" : "en-OM", {
    style: "currency",
    currency: CURRENCY,
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
    currencyDisplay: "code",
  }).format(amount);
}

/** Plain decimal, no symbol — for form inputs and admin tables. */
export function formatAmount(baisa: number): string {
  return (baisa / SUBUNITS).toFixed(3);
}

/** Parse a user-typed amount ("12.5", "12.500", "١٢.٥") back to baisa. */
export function parseAmount(input: string | number): number | null {
  if (typeof input === "number") return Number.isFinite(input) ? Math.round(input * SUBUNITS) : null;
  const normalized = input
    .trim()
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[,\s]/g, "");
  if (!/^\d*\.?\d*$/.test(normalized) || normalized === "" || normalized === ".") return null;
  return Math.round(Number(normalized) * SUBUNITS);
}

/** True when a stored figure looks like it predates the rial (whole rupees). */
export function looksLikeOldPrices(prices: number[]): boolean {
  return prices.some((price) => price % 10 === 0) && prices.every((price) => price >= 1000);
}
