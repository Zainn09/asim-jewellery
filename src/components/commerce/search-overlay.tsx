"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useUI } from "@/components/providers";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/provider";

interface SearchHit {
  type: "product" | "collection" | "category";
  title: string;
  subtitle?: string;
  href: string;
  image?: string;
  price?: number;
}

const SUGGESTIONS = ["rings", "silver chain", "bridal", "pearl", "gift", "personalised"];

/**
 * Predictive search. Queries a small JSON endpoint backed by the store so
 * results always reflect the live catalogue, including draft-proofing.
 */
export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useUI();
  const { price: money, t, locale } = useI18n();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (searchOpen) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
      return () => window.clearTimeout(timer);
    }
    setQuery("");
    setHits([]);
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setSearchOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setHits([]);
      return;
    }
    setLoading(true);
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("search failed");
        const data = (await response.json()) as { hits: SearchHit[] };
        setHits(data.hits);
        setActive(0);
      } catch (error) {
        if ((error as Error).name !== "AbortError") setHits([]);
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query]);

  const go = useCallback(
    (href: string) => {
      setSearchOpen(false);
      router.push(href);
    },
    [router, setSearchOpen],
  );

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => Math.min(current + 1, hits.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (hits[active]) go(hits[active].href);
      else if (query.trim()) go(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const grouped = useMemo(() => {
    return {
      products: hits.filter((hit) => hit.type === "product"),
      other: hits.filter((hit) => hit.type !== "product"),
    };
  }, [hits]);

  if (!searchOpen) return null;

  return (
    <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label="Search">
      <div className="absolute inset-0 bg-black/60 animate-fade" onClick={() => setSearchOpen(false)} />
      <div
        className="relative mx-auto mt-[8vh] w-[min(94vw,760px)] animate-fade-up border"
        style={{ background: "var(--bg)", borderColor: "var(--line)", boxShadow: "var(--shadow-soft)" }}
      >
        <div className="flex items-center gap-3 border-b px-5 py-4" style={{ borderColor: "var(--line)" }}>
          <Search className="size-5 shrink-0 text-[var(--muted)]" strokeWidth={1.3} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onKeyDown}
            type="search"
            placeholder={t("search.placeholder")}
            aria-label="Search the studio"
            aria-controls="search-results"
            className="w-full bg-transparent text-[1rem] outline-none placeholder:text-[var(--muted)]"
            autoComplete="off"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="grid size-8 place-items-center text-[var(--muted)] hover:text-[var(--ink)]"
            aria-label="Close search"
          >
            <X className="size-4" strokeWidth={1.5} />
          </button>
        </div>

        <div id="search-results" className="max-h-[62vh] overflow-y-auto overscroll-contain">
          {!query.trim() && (
            <div className="px-5 py-6">
              <p className="eyebrow mb-3">{locale === "ar" ? "جرّبي البحث عن" : "Try searching"}</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setQuery(suggestion)}
                    className="border px-3 py-1.5 text-[0.72rem] capitalize transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    style={{ borderColor: "var(--line-strong)" }}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {query.trim() && loading && hits.length === 0 && (
            <div className="space-y-2 px-5 py-6">
              <div className="skeleton h-14 w-full" />
              <div className="skeleton h-14 w-full" />
            </div>
          )}

          {query.trim() && !loading && hits.length === 0 && (
            <div className="px-5 py-10 text-center">
              <p className="font-[family-name:var(--font-display)] text-xl">{t("search.noResults")}</p>
              <p className="mx-auto mt-2 max-w-[34ch] text-sm text-[var(--muted)]">
                Try a material, a stone or an occasion — or browse the full collection.
              </p>
              <Link href="/shop" onClick={() => setSearchOpen(false)} className="btn btn-ghost btn-sm mt-5">
                Browse all jewellery
              </Link>
            </div>
          )}

          {grouped.products.length > 0 && (
            <div className="px-2 py-3">
              <p className="eyebrow px-3 pb-2">{locale === "ar" ? "القطع" : "Pieces"}</p>
              <ul>
                {grouped.products.map((hit) => {
                  const index = hits.indexOf(hit);
                  return (
                    <li key={hit.href}>
                      <button
                        type="button"
                        onMouseEnter={() => setActive(index)}
                        onClick={() => go(hit.href)}
                        className={cn(
                          "flex w-full items-center gap-3 px-3 py-2 text-left transition-colors",
                          active === index && "bg-[var(--accent-soft)]",
                        )}
                      >
                        {hit.image && (
                          <img src={hit.image} alt="" className="size-12 object-cover" loading="lazy" />
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[0.84rem]">{hit.title}</span>
                          <span className="block text-[0.7rem] text-[var(--muted)]">{hit.subtitle}</span>
                        </span>
                        {hit.price != null && (
                          <span className="text-[0.76rem] font-semibold">{money(hit.price)}</span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {grouped.other.length > 0 && (
            <div className="border-t px-2 py-3" style={{ borderColor: "var(--line)" }}>
              <p className="eyebrow px-3 pb-2">{locale === "ar" ? "المجموعات والفئات" : "Collections & categories"}</p>
              <ul>
                {grouped.other.map((hit) => {
                  const index = hits.indexOf(hit);
                  return (
                    <li key={hit.href}>
                      <button
                        type="button"
                        onMouseEnter={() => setActive(index)}
                        onClick={() => go(hit.href)}
                        className={cn(
                          "flex w-full items-center gap-2 px-3 py-2 text-left text-[0.82rem] transition-colors",
                          active === index && "bg-[var(--accent-soft)]",
                        )}
                      >
                        <span className="capitalize text-[var(--muted)]">{hit.type}</span>
                        <span className="text-[var(--ink)]">{hit.title}</span>
                        <ArrowUpRight className="ml-auto size-3.5 text-[var(--muted)]" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {query.trim() && hits.length > 0 && (
            <button
              type="button"
              onClick={() => go(`/search?q=${encodeURIComponent(query.trim())}`)}
              className="flex w-full items-center justify-center gap-2 border-t px-5 py-3 text-[0.68rem] uppercase tracking-[0.18em] text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
              style={{ borderColor: "var(--line)" }}
            >
              View all results for “{query}”
              <ArrowUpRight className="size-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
