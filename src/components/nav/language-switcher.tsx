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
 * rather than in the header chrome. `variant="floating"` pins a small pill to
 * the bottom corner of the viewport, always reachable without opening a menu.
 */
export function LanguageSwitcher({
  variant = "inline",
  className,
}: {
  variant?: "inline" | "bare" | "floating";
  className?: string;
}) {
  const { other, label, t, setLocale } = useI18n();

  // The floating pill is a fixed element, so it needs an explicit z-index and
  // a surface of its own — it renders over hero photography and page content.
  if (variant === "floating") {
    return (
      <button
        type="button"
        onClick={() => setLocale(other.locale)}
        lang={other.locale}
        dir={other.locale === "ar" ? "rtl" : "ltr"}
        aria-label={`${t("lang.switch")}: ${other.label}`}
        title={`${t("lang.switch")} — ${other.label}`}
        className={cn(
          // Sits above the mobile add-to-bag bar (which is ~4.5rem tall and
          // fixed at the bottom on product pages) rather than on top of it.
          "fixed bottom-5 z-[80] inline-flex items-center gap-2 rounded-full border px-3.5 py-2.5",
          "max-lg:bottom-[4.75rem]",
          "text-[0.68rem] font-medium shadow-[0_10px_30px_-12px_rgba(0,0,0,0.45)]",
          "transition-[transform,color,border-color,background-color] duration-300",
          "hover:-translate-y-0.5 hover:text-[var(--accent)] hover:border-[var(--accent)]",
          "backdrop-blur-md",
          // Logical inset so it moves to the left edge under dir=rtl instead of
          // sitting on top of the back-to-top affordance.
          "start-auto end-5",
          className,
        )}
        style={{
          background: "color-mix(in srgb, var(--bg) 88%, transparent)",
          borderColor: "var(--line-strong)",
          color: "var(--ink)",
        }}
      >
        <Languages className="size-[1.05em] shrink-0" strokeWidth={1.5} aria-hidden />
        <span>{other.label}</span>
      </button>
    );
  }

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
