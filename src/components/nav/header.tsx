"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Monogram } from "@/components/brand/marks";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useCart, useUI, useWishlist } from "@/components/providers";
import { MegaMenu, type CollectionPreview } from "@/components/nav/mega-menu";
import { PRIMARY_NAV, announcements, navLabel } from "@/data/navigation";
import { LanguageSwitcher } from "@/components/nav/language-switcher";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";

const OVERLAY_ROUTES = new Set(["/"]);

export function Header({ collections }: { collections: CollectionPreview[] }) {
  const pathname = usePathname();
  const overlay = OVERLAY_ROUTES.has(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { totals } = useCart();
  const { ids } = useWishlist();
  const { setCartOpen, setSearchOpen, setMenuOpen, menuOpen } = useUI();
  const { t, locale } = useI18n();

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 260 && y > last && !menuOpen);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [menuOpen]);

  const solid = scrolled || !overlay;

  return (
    <>
      <div id="top" />
      <AnnouncementBar />
      <header
        className={cn(
          "sticky top-0 z-50 transition-[transform,background-color,border-color,box-shadow] duration-500",
          hidden && "-translate-y-[120%]",
        )}
        style={{
          background: solid ? "color-mix(in srgb, var(--bg) 88%, transparent)" : "transparent",
          backdropFilter: solid ? "blur(14px)" : "none",
          borderBottom: `1px solid ${solid ? "var(--line)" : "transparent"}`,
          backgroundColor: solid ? "var(--bg)" : "transparent",
          color: overlay && !solid ? "#f5f0e6" : "var(--ink)",
        }}
      >
        <div className="mx-auto grid h-[var(--header-h,72px)] max-w-[1560px] grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-6 lg:px-10">
          {/* left: mobile trigger + desktop nav */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="grid size-10 place-items-center lg:hidden"
              aria-label={t("nav.menu")}
            >
              <Menu className="size-5" strokeWidth={1.3} />
            </button>
            <nav aria-label={locale === "ar" ? "التنقل الرئيسي" : "Primary"} className="hidden items-center gap-7 lg:flex">
              {PRIMARY_NAV.slice(0, 3).map((item) =>
                item.mega ? (
                  <MegaMenu
                    key={item.label}
                    variant={item.mega}
                    collections={collections}
                  />
                ) : (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="text-[0.7rem] font-medium uppercase tracking-[0.18em] transition-colors hover:text-[var(--accent)]"
                  >
                    {navLabel(item, locale)}
                  </Link>
                ),
              )}
            </nav>
          </div>

          {/* centre: wordmark */}
          <Link
            href="/"
            aria-label="Asim Jewellery Studio — home"
            className="group flex flex-col items-center justify-center gap-1"
          >
            {/*
              A quarter-turn on hover was a gimmick that read as a glitch on a
              four-fold monogram — the mark returning to its own shape. A slow
              scale keeps the geometry intact and still registers as a response.

              transform-gpu keeps the mark on its own layer so the scale does
              not repaint the wordmark beneath it.
            */}
            <Monogram
              className="size-6 origin-center transform-gpu transition-transform duration-700 ease-[var(--ease-lux)] group-hover:scale-[1.18] sm:size-7"
              title=""
            />
            <span className="font-[family-name:var(--font-display)] text-[1.35rem] leading-none tracking-[0.34em] transition-transform duration-700 ease-[var(--ease-lux)] group-hover:scale-[1.03] sm:text-[1.5rem] sm:tracking-[0.4em]">
              ASIM
            </span>
            <span className="hidden text-[0.46rem] uppercase tracking-[0.36em] opacity-70 transition-opacity duration-500 group-hover:opacity-100 sm:block">
              Jewellery Studio
            </span>
          </Link>

          {/* right: utilities */}
          <div className="flex items-center justify-end gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="grid size-10 place-items-center transition-colors hover:text-[var(--accent)]"
              aria-label={t("nav.search")}
            >
              <Search className="size-[18px]" strokeWidth={1.3} />
            </button>
            <Link
              href="/account"
              className="hidden size-10 place-items-center transition-colors hover:text-[var(--accent)] sm:grid"
              aria-label={t("nav.account")}
            >
              <User className="size-[18px]" strokeWidth={1.3} />
            </Link>
            <Link
              href="/wishlist"
              className="relative hidden size-10 place-items-center transition-colors hover:text-[var(--accent)] sm:grid"
              aria-label={`${t("nav.wishlist")}${ids.length ? `, ${ids.length}` : ""}`}
            >
              <WishlistGlyph />
              <Counter value={ids.length} />
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative grid size-10 place-items-center transition-colors hover:text-[var(--accent)]"
              aria-label={`${t("nav.cart")}${totals.count ? `, ${totals.count}` : ""}`}
            >
              <ShoppingBag className="size-[18px]" strokeWidth={1.3} />
              <Counter value={totals.count} />
            </button>
            <ThemeToggle className="hidden sm:grid" />
          </div>
        </div>
      </header>
      <MobileMenu />
    </>
  );
}

function Counter({ value }: { value: number }) {
  if (!value) return null;
  return (
    <span
      className="absolute right-1 top-1.5 grid min-w-[15px] place-items-center rounded-full px-1 text-[0.56rem] font-bold leading-4"
      style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
    >
      {value > 99 ? "99+" : value}
    </span>
  );
}

function WishlistGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth={1.3} aria-hidden>
      <path d="M12 20.5s-7.5-4.6-7.5-9.6A4.4 4.4 0 0 1 12 7.9a4.4 4.4 0 0 1 7.5 3c0 5-7.5 9.6-7.5 9.6Z" />
    </svg>
  );
}

function AnnouncementBar() {
  const { locale, price } = useI18n();
  // The threshold is read once from the same default the cart uses, so the
  // promise in the banner matches what checkout actually charges.
  const lines = announcements(locale, price(20000));
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % lines.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [lines.length]);

  return (
    <div
      className="relative z-50 overflow-hidden border-b text-center"
      style={{ borderColor: "var(--line)", background: "var(--bg-deep)", color: "var(--muted)" }}
    >
      <p
        key={index}
        className="animate-fade px-4 py-2 text-[0.6rem] uppercase tracking-[0.22em] sm:text-[0.63rem]"
      >
        {lines[index % lines.length]}
      </p>
    </div>
  );
}

function MobileMenu() {
  const { menuOpen, setMenuOpen } = useUI();
  const pathname = usePathname();
  const { ids } = useWishlist();
  const { totals } = useCart();
  const { t, locale } = useI18n();
  const [section, setSection] = useState<string | null>(null);

  useEffect(() => setMenuOpen(false), [pathname, setMenuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen, setMenuOpen]);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[90] lg:hidden",
        menuOpen ? "pointer-events-auto" : "pointer-events-none",
      )}
      aria-hidden={!menuOpen}
    >
      <div
        className={cn("absolute inset-0 bg-black/50 transition-opacity duration-400", menuOpen ? "opacity-100" : "opacity-0")}
        onClick={() => setMenuOpen(false)}
      />
      <div
        className={cn(
          "absolute inset-y-0 left-0 flex w-[min(92vw,420px)] flex-col transition-transform duration-500",
          menuOpen ? "translate-x-0" : "-translate-x-full",
        )}
        style={{ background: "var(--bg)", transitionTimingFunction: "cubic-bezier(0.22,1,0.36,1)" }}
        role="dialog"
        aria-modal="true"
        aria-label={t("nav.menu")}
      >
        <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "var(--line)" }}>
          <span className="font-[family-name:var(--font-display)] text-lg tracking-[0.34em]">ASIM</span>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="grid size-10 place-items-center"
            aria-label={t("nav.close")}
          >
            <X className="size-5" strokeWidth={1.3} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6">
          <ul className="space-y-1">
            {PRIMARY_NAV.map((item) => {
              const expandable = Boolean(item.mega);
              const expanded = section === item.label;
              return (
                <li key={item.label} className="border-b" style={{ borderColor: "var(--line)" }}>
                  <div className="flex items-center justify-between">
                    <Link
                      href={item.href}
                      className="flex-1 py-4 font-[family-name:var(--font-display)] text-2xl"
                    >
                      {item.label}
                    </Link>
                    {expandable && (
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-label={`${expanded ? (locale === "ar" ? "إغلاق" : "Collapse") : locale === "ar" ? "فتح" : "Expand"} ${navLabel(item, locale)}`}
                        onClick={() => setSection(expanded ? null : item.label)}
                        className="grid size-10 place-items-center text-[var(--muted)]"
                      >
                        <span className={cn("block text-xl transition-transform", expanded && "rotate-45")}>+</span>
                      </button>
                    )}
                  </div>
                  {expandable && (
                    <div className={cn("grid transition-[grid-template-rows] duration-400", expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                      <div className="overflow-hidden">
                        {item.mega === "shop" && <MobileLinkGroups />}
                        {item.mega === "collections" && (
                          <ul className="pb-4">
                            {collectionsPreviewSeed.map((entry) => (
                              <li key={entry.href}>
                                <Link href={entry.href} className="block py-2 text-sm text-[var(--ink-soft)]">
                                  {navLabel(entry, locale)}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                        {item.mega === "story" && <MobileStoryLinks />}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
            <li>
              <Link href="/gifting" className="block border-b py-4 font-[family-name:var(--font-display)] text-2xl" style={{ borderColor: "var(--line)" }}>
                {locale === "ar" ? "الهدايا" : "Gifting"}
              </Link>
            </li>
          </ul>

          <div className="mt-8 grid grid-cols-2 gap-3">
            <Link href="/wishlist" className="btn btn-ghost btn-sm">
              {t("nav.wishlist")} {ids.length ? `(${ids.length})` : ""}
            </Link>
            <Link href="/account" className="btn btn-ghost btn-sm">
              {t("nav.account")}
            </Link>
            <Link href="/cart" className="btn btn-ghost btn-sm">
              {t("nav.cart")} {totals.count ? `(${totals.count})` : ""}
            </Link>
            <Link href="/contact" className="btn btn-ghost btn-sm">
              {t("nav.contact")}
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-between border-t px-5 py-4" style={{ borderColor: "var(--line)" }}>
          <span className="text-[0.62rem] uppercase tracking-[0.2em] text-[var(--muted)]">{t("theme.toggle")}</span>
          <ThemeToggle />
        </div>

        <div className="border-t px-5 py-3" style={{ borderColor: "var(--line)" }}>
          <LanguageSwitcher variant="bare" />
        </div>
      </div>
    </div>
  );
}

const collectionsPreviewSeed = [
  { label: "All Collections", labelAr: "كل المجموعات", href: "/collections" },
  { label: "Signature", labelAr: "التوقيع", href: "/collections/signature" },
  { label: "Everyday Elegance", labelAr: "أناقة كل يوم", href: "/collections/everyday-elegance" },
  { label: "Bridal", labelAr: "العروس", href: "/collections/bridal" },
  { label: "Gemstone", labelAr: "الأحجار الكريمة", href: "/collections/gemstone" },
  { label: "Personalised", labelAr: "المخصّصة", href: "/collections/personalised" },
  { label: "Limited Edition", labelAr: "إصدار محدود", href: "/collections/limited-edition" },
];

function MobileLinkGroups() {
  const { locale } = useI18n();
  return (
    <div className="pb-4">
      {SHOP_COLUMN_TITLES.map((title, index) => (
        <div key={title.en} className={index > 0 ? "mt-4" : ""}>
          <p className="eyebrow mb-2 text-[var(--accent)]">
            {locale === "ar" ? title.ar : title.en}
          </p>
          <ul className="grid grid-cols-2 gap-x-4">
            {SHOP_COLUMN_LINKS[index].map((link) => (
              <li key={link.href + link.label}>
                <Link href={link.href} className="block py-1.5 text-[0.83rem] text-[var(--ink-soft)]">
                  {navLabel(link, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function MobileStoryLinks() {
  const { locale } = useI18n();
  return (
    <ul className="pb-4">
      {STORY_ITEMS.map((link) => (
        <li key={link.href}>
          <Link href={link.href} className="block py-2 text-sm text-[var(--ink-soft)]">
            {locale === "ar" ? link.labelAr : link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

// Static mirrors of the mega-menu data, imported separately to keep the
// mobile drawer dependency-free and instantly expandable.
import { SHOP_COLUMNS, STORY_LINKS } from "@/data/navigation";
const SHOP_COLUMN_TITLES = SHOP_COLUMNS.map((column) => ({ en: column.title, ar: column.titleAr ?? column.title }));
const SHOP_COLUMN_LINKS = SHOP_COLUMNS.map((column) => column.links);
const STORY_ITEMS = STORY_LINKS.map((link) => ({
  label: link.label,
  labelAr: link.labelAr ?? link.label,
  href: link.href,
}));
