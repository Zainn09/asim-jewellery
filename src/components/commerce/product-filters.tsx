"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import type { ProductFacets } from "@/lib/db";
import { cn, formatPrice } from "@/lib/utils";

const FILTER_KEYS = [
  "category",
  "collection",
  "material",
  "gemstone",
  "colour",
  "occasion",
  "badge",
  "availability",
  "min",
  "max",
] as const;

type FilterKey = (typeof FILTER_KEYS)[number];

interface FilterGroup {
  key: FilterKey;
  label: string;
  options: { value: string; label: string; count: number }[];
}

export function ProductFilters({
  facets,
  total,
  compact = false,
}: {
  facets: ProductFacets;
  total: number;
  compact?: boolean;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const selected = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const key of FILTER_KEYS) {
      const values = params.getAll(key);
      if (values.length) map[key] = values;
    }
    return map;
  }, [params]);

  const groups: FilterGroup[] = useMemo(
    () =>
      [
        { key: "category" as const, label: "Category", options: facets.categories.map((c) => ({ value: c.slug, label: c.name, count: c.count })) },
        { key: "collection" as const, label: "Collection", options: facets.collections.map((c) => ({ value: c.slug, label: c.name, count: c.count })) },
        { key: "material" as const, label: "Material", options: facets.materials.map((m) => ({ ...m, label: m.value })) },
        { key: "gemstone" as const, label: "Gemstone", options: facets.gemstones.map((m) => ({ ...m, label: m.value })) },
        { key: "colour" as const, label: "Colour", options: facets.colours.map((m) => ({ ...m, label: m.value })) },
        {
          key: "occasion" as const,
          label: "Occasion",
          options: facets.occasions.map((m) => ({ ...m, label: titleCase(m.value) })),
        },
        { key: "badge" as const, label: "Edit", options: facets.badges.map((b) => ({ value: b.value, label: b.value === "new" ? "New in" : "Best sellers", count: b.count })) },
      ].filter((group) => group.options.length > 0),
    [facets],
  );

  const apply = useCallback(
    (key: FilterKey, value: string | null, options: { replace?: boolean; min?: number; max?: number } = {}) => {
      const next = new URLSearchParams(params.toString());
      next.delete("page");
      if (key === "min" || key === "max") {
        if (options.min != null && !Number.isNaN(options.min)) next.set("min", String(options.min));
        else next.delete("min");
        if (options.max != null && !Number.isNaN(options.max)) next.set("max", String(options.max));
        else next.delete("max");
      } else if (value) {
        const current = next.getAll(key);
        if (current.includes(value)) {
          next.delete(key);
          current.filter((item) => item !== value).forEach((item) => next.append(key, item));
        } else {
          next.append(key, value);
        }
      }
      router.push(`?${next.toString()}`, { scroll: false });
    },
    [params, router],
  );

  const clearAll = () => {
    const next = new URLSearchParams();
    const sort = params.get("sort");
    const q = params.get("q");
    if (sort) next.set("sort", sort);
    if (q) next.set("q", q);
    router.push(next.toString() ? `?${next.toString()}` : "?", { scroll: false });
  };

  const activeCount = Object.values(selected).reduce((sum, values) => sum + values.length, 0);

  const panel = (
    <div className={cn("space-y-0", compact && "text-[0.78rem]")}>
      <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--line)" }}>
        <p className="text-[0.64rem] uppercase tracking-[0.2em] text-[var(--muted)]">
          {total} {total === 1 ? "piece" : "pieces"}
        </p>
        {activeCount > 0 && (
          <button type="button" onClick={clearAll} className="text-[0.64rem] uppercase tracking-[0.12em] text-[var(--accent)] hover:underline">
            Clear all ({activeCount})
          </button>
        )}
      </div>

      <PriceFilter
        min={facets.priceRange.min}
        max={facets.priceRange.max}
        active={{ min: selected.min?.[0], max: selected.max?.[0] }}
        onChange={(min, max) => apply("min", null, { min, max })}
      />

      {groups.map((group) => (
        <FilterSection
          key={group.key}
          label={group.label}
          defaultOpen={group.key === "category" || group.key === "collection" || Boolean(selected[group.key])}
        >
          <ul className="space-y-1">
            {group.options.map((option) => {
              const checked = selected[group.key]?.includes(option.value) ?? false;
              return (
                <li key={option.value}>
                  <label className="group flex cursor-pointer items-center gap-2.5 py-1">
                    <span
                      className={cn(
                        "grid size-3.5 shrink-0 place-items-center border transition-colors",
                        checked ? "border-[var(--accent)] bg-[var(--accent)]" : "border-[var(--line-strong)] group-hover:border-[var(--accent)]",
                      )}
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={checked}
                        onChange={() => apply(group.key, option.value)}
                      />
                      {checked && (
                        <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="var(--accent-ink)" strokeWidth="2">
                          <path d="M2.5 6.2 4.8 8.5 9.5 3.6" />
                        </svg>
                      )}
                    </span>
                    <span className="flex-1 text-[var(--ink-soft)] group-hover:text-[var(--ink)]">{option.label}</span>
                    <span className="text-[0.64rem] text-[var(--muted)]">{option.count}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </FilterSection>
      ))}

      <FilterSection label="Availability" defaultOpen={Boolean(selected.availability)}>
        <ul className="space-y-1">
          {[
            { value: "in-stock", label: "Ready to ship" },
            { value: "made-to-order", label: "Made to order" },
          ].map((option) => {
            const checked = selected.availability?.includes(option.value) ?? false;
            return (
              <li key={option.value}>
                <label className="group flex cursor-pointer items-center gap-2.5 py-1">
                  <span
                    className={cn(
                      "grid size-3.5 shrink-0 place-items-center border transition-colors",
                      checked ? "border-[var(--accent)] bg-[var(--accent)]" : "border-[var(--line-strong)]",
                    )}
                  >
                    <input type="checkbox" className="sr-only" checked={checked} onChange={() => apply("availability", option.value)} />
                    {checked && (
                      <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="var(--accent-ink)" strokeWidth="2">
                        <path d="M2.5 6.2 4.8 8.5 9.5 3.6" />
                      </svg>
                    )}
                  </span>
                  <span className="text-[var(--ink-soft)] group-hover:text-[var(--ink)]">{option.label}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </FilterSection>
    </div>
  );

  return (
    <>
      {/* mobile trigger */}
      <div className="flex items-center justify-between border-b pb-3 lg:hidden" style={{ borderColor: "var(--line)" }}>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-2 border px-3 py-2 text-[0.66rem] uppercase tracking-[0.14em]"
          style={{ borderColor: "var(--line-strong)" }}
        >
          <SlidersHorizontal className="size-3.5" strokeWidth={1.5} />
          Filter {activeCount > 0 && `(${activeCount})`}
        </button>
        <p className="text-[0.66rem] text-[var(--muted)]">
          {total} {total === 1 ? "piece" : "pieces"}
        </p>
      </div>

      <aside className="hidden lg:block" aria-label="Product filters">
        {panel}
      </aside>

      {/* mobile drawer */}
      <div className={cn("fixed inset-0 z-[96] lg:hidden", mobileOpen ? "pointer-events-auto" : "pointer-events-none")} aria-hidden={!mobileOpen}>
        <div
          className={cn("absolute inset-0 bg-black/50 transition-opacity", mobileOpen ? "opacity-100" : "opacity-0")}
          onClick={() => setMobileOpen(false)}
        />
        <div
          className={cn(
            "absolute inset-y-0 left-0 flex w-[88vw] max-w-[380px] flex-col transition-transform duration-400",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
          style={{ background: "var(--bg)", transitionTimingFunction: "cubic-bezier(0.22,1,0.36,1)" }}
          role="dialog"
          aria-modal="true"
          aria-label="Filters"
        >
          <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "var(--line)" }}>
            <p className="text-[0.7rem] uppercase tracking-[0.2em]">Filter</p>
            <button type="button" onClick={() => setMobileOpen(false)} className="grid size-9 place-items-center" aria-label="Close filters">
              <X className="size-4.5" strokeWidth={1.4} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-4">{panel}</div>
          <div className="border-t p-4" style={{ borderColor: "var(--line)" }}>
            <button type="button" onClick={() => setMobileOpen(false)} className="btn btn-solid btn-block">
              Show {total} {total === 1 ? "piece" : "pieces"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function FilterSection({ label, children, defaultOpen = false }: { label: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border-b py-3.5" style={{ borderColor: "var(--line)" }}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-[0.68rem] font-semibold uppercase tracking-[0.14em]">{label}</span>
        <ChevronDown className={cn("size-3.5 text-[var(--muted)] transition-transform duration-300", open && "rotate-180")} />
      </button>
      <div className={cn("grid transition-[grid-template-rows] duration-300", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden">
          <div className="pt-3">{children}</div>
        </div>
      </div>
    </section>
  );
}

function PriceFilter({
  min,
  max,
  active,
  onChange,
}: {
  min: number;
  max: number;
  active: { min?: string; max?: string };
  onChange: (min?: number, max?: number) => void;
}) {
  const [localMin, setLocalMin] = useState(active.min ?? "");
  const [localMax, setLocalMax] = useState(active.max ?? "");

  return (
    <FilterSection label="Price" defaultOpen>
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          onChange(localMin ? Number(localMin) : undefined, localMax ? Number(localMax) : undefined);
        }}
      >
        <div className="flex-1">
          <label htmlFor="price-min" className="mb-1 block text-[0.6rem] text-[var(--muted)]">
            From
          </label>
          <input
            id="price-min"
            type="number"
            inputMode="numeric"
            value={localMin}
            min={0}
            max={max}
            placeholder={String(min)}
            onChange={(event) => setLocalMin(event.target.value)}
            className="field px-2 py-1.5 text-[0.78rem]"
          />
        </div>
        <div className="flex-1">
          <label htmlFor="price-max" className="mb-1 block text-[0.6rem] text-[var(--muted)]">
            To
          </label>
          <input
            id="price-max"
            type="number"
            inputMode="numeric"
            value={localMax}
            min={0}
            max={max}
            placeholder={String(max)}
            onChange={(event) => setLocalMax(event.target.value)}
            className="field px-2 py-1.5 text-[0.78rem]"
          />
        </div>
        <button type="submit" className="btn btn-ghost btn-sm px-2.5" aria-label="Apply price filter">
          Go
        </button>
      </form>
      <p className="mt-2 text-[0.62rem] text-[var(--muted)]">
        Catalogue range {formatPrice(min)} – {formatPrice(max)}
      </p>
    </FilterSection>
  );
}

function titleCase(value: string) {
  return value.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
