import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  href?: string;
}

/**
 * Breadcrumbs, paired with BreadcrumbList structured data by the page that
 * renders them.
 */
export function Breadcrumbs({ items, light = false }: { items: Crumb[]; light?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[0.64rem] uppercase tracking-[0.16em]">
      <ol className={cn("flex flex-wrap items-center gap-1.5", light ? "text-[#f5f0e6]/65" : "text-[var(--muted)]")}>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              {item.href && !last ? (
                <Link href={item.href} className="transition-colors hover:text-[var(--accent)]">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className={last ? (light ? "text-[#f5f0e6]" : "text-[var(--ink)]") : undefined}>
                  {item.label}
                </span>
              )}
              {!last && <ChevronRight className="size-3 opacity-60" aria-hidden />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function breadcrumbSchema(items: Crumb[], base: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: item.href ? new URL(item.href, base).toString() : undefined,
    })),
  };
}
