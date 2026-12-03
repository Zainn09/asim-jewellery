"use client";

import { Languages } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";

/**
 * Toggles between English and Arabic.
 *
 * A two-language site does not need a dropdown: a single labelled button that
 * shows the language you would get is quicker to understand and to operate
 * than a menu containing exactly two options.
 *
 * `variant="bare"` is used inside the mobile drawer, where it sits in a list
 * rather than in the header chrome.
 */
export function LanguageSwitcher({
  variant = "inline",
  className,
}: {
  variant?: "inline" | "bare";
  className?: string;
}) {
  const { other, label, t, setLocale } = useI18n();

  return (
    <button
      type="button"
      onClick={() => setLocale(other.locale)}
      // The name of the target language is in its own script, so it is marked
      // with its own language and direction for assistive technology.
      lang={other.locale}
      dir={other.locale === "ar" ? "rtl" : "ltr"}
      aria-label={`${t("lang.switch")}: ${other.label}`}
      title={`${t("lang.switch")} — ${other.label}`}
      className={cn(
        "group inline-flex items-center gap-2 transition-colors hover:text-[var(--accent)]",
        variant === "inline"
          ? "text-[0.62rem] font-medium uppercase tracking-[0.2em] text-[var(--muted)]"
          : "w-full px-1 py-2 text-start text-[0.95rem] text-[var(--ink)]",
        className,
      )}
    >
      <Languages className="size-[1.05em] shrink-0" strokeWidth={1.5} aria-hidden />
      <span className={variant === "inline" ? "" : "flex-1"}>
        {variant === "inline" ? other.label : `${t("lang.switch")} — ${other.label}`}
      </span>
      <span className="sr-only">{`(${label})`}</span>
    </button>
  );
}
