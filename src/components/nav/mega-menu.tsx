"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Circle,
  CircleDot,
  CircleEllipsis,
  Diamond,
  Gem,
  Layers,
  Link2,
  MoveRight,
  Sparkles,
} from "lucide-react";
import {
  SHOP_COLUMNS,
  STORY_LINKS,
  navLabel,
  navDescription,
  type MegaColumn,
} from "@/data/navigation";
import { CategoryPreview } from "@/components/nav/category-preview";
import { useI18n } from "@/lib/i18n/provider";
import { collectionText } from "@/lib/i18n/content";
import { cn } from "@/lib/utils";

const ICONS: Record<string, ReactNode> = {
  "circle-dot": <CircleDot aria-hidden strokeWidth={1.2} />,
  link: <Link2 aria-hidden strokeWidth={1.2} />,
  gem: <Gem aria-hidden strokeWidth={1.2} />,
  circle: <Circle aria-hidden strokeWidth={1.2} />,
  "circle-ellipsis": <CircleEllipsis aria-hidden strokeWidth={1.2} />,
  diamond: <Diamond aria-hidden strokeWidth={1.2} />,
  layers: <Layers aria-hidden strokeWidth={1.2} />,
  sparkles: <Sparkles aria-hidden strokeWidth={1.2} />,
};

export interface CollectionPreview {
  slug: string;
  name: string;
  nameAr?: string;
  tagline?: string;
  taglineAr?: string;
  image?: string;
  count: number;
}

export interface MegaMenuProps {
  variant: "shop" | "collections" | "story";
  collections?: CollectionPreview[];
}

/**
 * The editorial mega menu. Opens on hover (fine pointers) and on click /
 * Enter (keyboard + touch). Escape and outside clicks close it; moving the
 * pointer between columns does not, because the panel is the hover target.
 */
export function MegaMenu({ variant, collections = [] }: MegaMenuProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);
  const pathname = usePathname();

  // Following a link inside the panel should dismiss it rather than leaving it
  // hanging over the page the shopper just navigated to.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const clearTimer = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onClick = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const openOnHover = () => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    clearTimer();
    setOpen(true);
  };

  const closeOnLeave = () => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    clearTimer();
    closeTimer.current = window.setTimeout(() => setOpen(false), 180);
  };

  return (
    /*
      Deliberately not `relative`: the panel below anchors to the nearest
      positioned ancestor, and that needs to be the sticky <header> so the
      panel sits flush under it. Anchoring the wrapper would start the panel at
      the button's own bottom edge, halfway up the bar.
    */
    <div
      ref={wrapRef}
      onMouseEnter={openOnHover}
      onMouseLeave={closeOnLeave}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
        onFocus={() => setOpen(true)}
        className={cn(
          "relative flex items-center gap-1.5 py-2 text-[0.7rem] font-medium uppercase tracking-[0.18em] transition-colors",
          open ? "text-[var(--accent)]" : "hover:text-[var(--accent)]",
        )}
      >
        {variant === "shop"
          ? t("nav.shop")
          : variant === "collections"
            ? t("nav.collections")
            : t("nav.story")}
        <span
          aria-hidden
          className={cn(
            "mt-px block h-[3px] w-[3px] rotate-45 border-b border-r border-current transition-transform duration-300",
            open && "rotate-[225deg] -translate-y-px",
          )}
        />
      </button>

      <div
        className={cn(
          /*
            Anchored to the header's bottom edge rather than a fixed offset from
            the top of the viewport. The announcement bar sits above the sticky
            header, so a hard-coded 72px pushed the panel up over the header's
            own bottom third — the menu appeared to overlap the navigation it
            belongs to.
          */
          "absolute inset-x-0 top-full z-40 origin-top transition-[opacity,transform,visibility] duration-300",
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-2 opacity-0",
        )}
        style={{ transitionTimingFunction: "cubic-bezier(0.22,1,0.36,1)" }}
        aria-hidden={!open}
      >
        {variant === "shop" && <ShopPanel open={open} />}
        {variant === "collections" && <CollectionsPanel collections={collections} open={open} />}
        {variant === "story" && <StoryPanel open={open} />}
      </div>
    </div>
  );
}

function PanelShell({ children, width }: { children: ReactNode; width?: string }) {
  return (
    <div
      className="border-y shadow-[0_30px_60px_-40px_rgba(0,0,0,0.6)]"
      style={{
        background: "var(--bg)",
        borderColor: "var(--line)",
        /*
          Must be set explicitly. The panel is a DOM child of <header>, and on
          the homepage the header switches its own colour to near-white so it
          reads over the dark hero image. Inheriting that put cream text on the
          cream panel in light mode — the menu rendered as a blank box. The
          panel sits on a solid background, so it always wants the ink colour.
        */
        color: "var(--ink)",
      }}
    >
      <div className={cn("mx-auto px-6 py-9 lg:px-10 lg:py-11", width ?? "max-w-[1420px]")}>{children}</div>
    </div>
  );
}

function ShopPanel({ open }: { open: boolean }) {
  /* Which category link the pointer is over, by href. Held here rather than in
     the link because the photograph pane sits in a different grid column. */
  const [active, setActive] = useState<string | null>(null);

  const categoryColumn = SHOP_COLUMNS[0];
  const activeLink =
    categoryColumn.links.find((link) => link.href === active) ??
    categoryColumn.links.find((link) => link.preview);

  return (
    <PanelShell>
      <div className={cn("grid gap-10 lg:grid-cols-[repeat(3,minmax(0,1fr))_1.15fr] lg:gap-8 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}>
        {SHOP_COLUMNS.map((column, index) => (
          <MegaColumnView
            key={column.title}
            column={column}
            index={index}
            activeHref={index === 0 ? active : null}
            onHoverLink={index === 0 ? setActive : undefined}
          />
        ))}
        <div className="hidden lg:block">
          <div className="group/preview">
            <CategoryPreview
              preview={activeLink?.preview}
              labels={{ browse: "Browse" }}
            />
          </div>
        </div>
        <GiftingPanel open={open} />
      </div>
    </PanelShell>
  );
}

function MegaColumnView({
  column,
  index,
  activeHref,
  onHoverLink,
}: {
  column: MegaColumn;
  index: number;
  activeHref?: string | null;
  onHoverLink?: (href: string | null) => void;
}) {
  const { locale } = useI18n();
  return (
    <div
      className="min-w-0 animate-fade-up"
      style={{ animationDelay: `${80 + index * 45}ms` }}
    >
      <p className="eyebrow mb-5 text-[var(--accent)]">
        {locale === "ar" && column.titleAr ? column.titleAr : column.title}
      </p>
      <ul className="space-y-0.5">
        {column.links.map((link) => (
          <li key={link.href + link.label}>
            <Link
              href={link.href}
              onMouseEnter={() => onHoverLink?.(link.href)}
              onFocus={() => onHoverLink?.(link.href)}
              className={cn(
                "group flex items-center gap-3 border-b border-transparent py-2 text-[0.86rem] transition-colors hover:border-[var(--line)] hover:text-[var(--accent)]",
                activeHref === link.href ? "text-[var(--accent)]" : "text-[var(--ink-soft)]",
              )}
            >
              {link.icon && (
                <span className="grid size-[17px] shrink-0 place-items-center text-[var(--muted)] transition-colors group-hover:text-[var(--accent)] [&>svg]:size-[17px]">
                  {ICONS[link.icon] ?? <Circle strokeWidth={1.2} />}
                </span>
              )}
              <span className="truncate">{navLabel(link, locale)}</span>
              <MoveRight
                aria-hidden
                className="ml-auto size-3 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-60"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function GiftingPanel({ open }: { open: boolean }) {
  const { locale } = useI18n();
  return (
    <div
      className="relative min-h-[280px] overflow-hidden animate-fade-up"
      style={{ animationDelay: "230ms" }}
    >
      <Link href="/gifting" className="group block h-full">
        <div className="relative h-full min-h-[280px] overflow-hidden bg-[var(--surface)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/editorial-gifting.webp"
            alt="Ivory gift boxes tied with gold cord beside a dried rose"
            className="absolute inset-0 size-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.04]"
            loading={open ? "eager" : "lazy"}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(17,15,12,0.86) 0%, rgba(17,15,12,0.35) 48%, rgba(17,15,12,0.05) 100%)",
            }}
          />
          <div className="relative flex h-full flex-col justify-end p-6 text-[#f5f0e6]">
            <p className="eyebrow mb-2 text-[#d6b779]">
              {locale === "ar" ? "فنّ الإهداء" : "The Art of Giving"}
            </p>
            <p className="mb-4 max-w-[24ch] font-[family-name:var(--font-display)] text-[1.55rem] leading-[1.1]">
              {locale === "ar"
                ? "اكتشف قطعاً تجعل كل لحظة لا تُنسى."
                : "Discover pieces that make every moment unforgettable."}
            </p>
            <span className="inline-flex items-center gap-2 text-[0.63rem] font-semibold uppercase tracking-[0.2em]">
              {locale === "ar" ? "استكشف الهدايا" : "Explore gifting"}
              <MoveRight aria-hidden className="size-3.5 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180" />
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}

function CollectionsPanel({ collections, open }: { collections: CollectionPreview[]; open: boolean }) {
  const { locale } = useI18n();
  return (
    <PanelShell width="max-w-[1420px]">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-[var(--accent)]">
            {locale === "ar" ? "المجموعات" : "The Collections"}
          </p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-2xl">
            {locale === "ar" ? "ستّ طرق إلى الدار" : "Six ways into the house"}
          </p>
        </div>
        <Link href="/collections" className="link-line text-[var(--ink-soft)] hover:text-[var(--accent)]">
          {locale === "ar" ? "عرض الكل" : "View all"}
          <MoveRight aria-hidden className="size-3.5 rtl:rotate-180" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {collections.slice(0, 6).map((collection, index) => (
          <Link
            key={collection.slug}
            href={`/collections/${collection.slug}`}
            className={cn("group block animate-fade-up", open ? "opacity-100" : "opacity-0")}
            style={{ animationDelay: `${index * 40}ms` }}
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-[var(--surface)]">
              {collection.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={collection.image}
                  alt=""
                  className="size-full object-cover transition-transform duration-[1400ms] group-hover:scale-[1.06]"
                  loading={open ? "eager" : "lazy"}
                />
              ) : (
                <div
                  className="grid size-full place-items-center"
                  style={{ background: "linear-gradient(150deg, var(--surface), var(--bg-deep))" }}
                >
                  <span className="font-[family-name:var(--font-display)] text-3xl text-[var(--line-strong)]">
                    {collection.name.slice(0, 1)}
                  </span>
                </div>
              )}
              <div
                className="absolute inset-0 opacity-70 transition-opacity duration-500 group-hover:opacity-95"
                style={{ background: "linear-gradient(to top, rgba(15,13,10,0.78), transparent 62%)" }}
              />
              <div className="absolute inset-x-0 bottom-0 p-3 text-[#f5f0e6]">
                <p className="font-[family-name:var(--font-display)] text-[1.02rem] leading-tight">
                  {collectionText(collection, locale).name}
                </p>
                <p className="mt-1 text-[0.62rem] uppercase tracking-[0.14em] opacity-75">
                  {collection.count} {collection.count === 1 ? "piece" : "pieces"}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </PanelShell>
  );
}

function StoryPanel({ open }: { open: boolean }) {
  const { locale } = useI18n();
  return (
    <PanelShell width="max-w-[680px]">
      <div className="ml-auto">
        <p className="eyebrow mb-5 text-[var(--accent)]">
          {locale === "ar" ? "الدار" : "The House"}
        </p>
        <ul className="divide-y divide-[var(--line)]">
          {STORY_LINKS.map((link, index) => (
            <li key={link.href} className={cn(open ? "animate-fade-up" : "opacity-0")} style={{ animationDelay: `${index * 40}ms` }}>
              <Link href={link.href} className="group flex items-start justify-between gap-6 py-4">
                <span>
                  <span className="block text-[0.98rem] transition-colors group-hover:text-[var(--accent)]">
                    {navLabel(link, locale)}
                  </span>
                  {navDescription(link, locale) && (
                    <span className="mt-1 block text-[0.78rem] leading-relaxed text-[var(--muted)]">
                      {navDescription(link, locale)}
                    </span>
                  )}
                </span>
                <MoveRight
                  aria-hidden
                  className="mt-1 size-4 shrink-0 -translate-x-2 text-[var(--accent)] opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </PanelShell>
  );
}
