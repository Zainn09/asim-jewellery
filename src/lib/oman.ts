/**
 * Oman's eleven governorates, in both languages.
 *
 * Checkout asks for a governorate rather than a state or province: it is the
 * first-level division couriers here actually route by, and Oman does not use
 * postal codes for delivery, so asking for one would be a field nobody fills
 * in correctly. A free-text city is still collected alongside it.
 */
export const OMAN_GOVERNORATES = [
  { value: "Muscat", en: "Muscat", ar: "مسقط" },
  { value: "Dhofar", en: "Dhofar", ar: "ظفار" },
  { value: "Musandam", en: "Musandam", ar: "مسندم" },
  { value: "Al Buraimi", en: "Al Buraimi", ar: "البريمي" },
  { value: "Ad Dakhiliyah", en: "Ad Dakhiliyah", ar: "الداخلية" },
  { value: "Al Batinah North", en: "Al Batinah North", ar: "شمال الباطنة" },
  { value: "Al Batinah South", en: "Al Batinah South", ar: "جنوب الباطنة" },
  { value: "Ash Sharqiyah North", en: "Ash Sharqiyah North", ar: "شمال الشرقية" },
  { value: "Ash Sharqiyah South", en: "Ash Sharqiyah South", ar: "جنوب الشرقية" },
  { value: "Adh Dhahirah", en: "Adh Dhahirah", ar: "الظاهرة" },
  { value: "Al Wusta", en: "Al Wusta", ar: "الوسطى" },
] as const;

export function governorateLabel(value: string, locale: string): string {
  const match = OMAN_GOVERNORATES.find((entry) => entry.value === value);
  if (!match) return value;
  return locale === "ar" ? match.ar : match.en;
}
