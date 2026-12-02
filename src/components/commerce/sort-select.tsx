"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown } from "lucide-react";

const OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "best-selling", label: "Best selling" },
];

export function SortSelect() {
  const params = useSearchParams();
  const router = useRouter();
  const current = params.get("sort") ?? "featured";

  return (
    <div className="relative inline-flex items-center">
      <label htmlFor="sort" className="sr-only">
        Sort products
      </label>
      <select
        id="sort"
        value={current}
        onChange={(event) => {
          const next = new URLSearchParams(params.toString());
          next.delete("page");
          if (event.target.value === "featured") next.delete("sort");
          else next.set("sort", event.target.value);
          router.push(next.toString() ? `?${next.toString()}` : "?", { scroll: false });
        }}
        className="appearance-none bg-transparent py-2 pl-1 pr-7 text-[0.66rem] uppercase tracking-[0.14em] outline-none"
      >
        {OPTIONS.map((option) => (
          <option key={option.value} value={option.value} style={{ background: "var(--bg)", color: "var(--ink)" }}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-0 size-3.5 text-[var(--muted)]" />
    </div>
  );
}
