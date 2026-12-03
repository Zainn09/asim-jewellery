"use client";

import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart, useUI, useWishlist } from "@/components/providers";
import { useI18n } from "@/lib/i18n/provider";

interface SavedItem {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  material?: string;
  stock: number;
}

export default function WishlistPage() {
  const { price: money, t, locale } = useI18n();
  const { ids, ready, remove, clear } = useWishlist();
  const { addLine } = useCart();
  const { setCartOpen, toast } = useUI();
  const [items, setItems] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (ids.length === 0) {
      setItems([]);
      return;
    }
    setLoading(true);
    fetch("/api/products?ids=" + encodeURIComponent(ids.join(",")))
      .then((response) => response.json())
      .then((data: { items: SavedItem[] }) => setItems(data.items))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [ids, ready]);

  return (
    <div className="shell py-12 sm:py-16">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-3 text-[var(--accent)]">Saved pieces</p>
          <h1 className="display-xl">Your wishlist</h1>
          <p className="lede mt-3">
            Saved on this device. Add to your bag when you are ready — nothing is reserved until you check out.
          </p>
        </div>
        {items.length > 0 && (
          <button type="button" onClick={clear} className="link-line text-[0.64rem] text-[var(--muted)] hover:text-[var(--accent)]">
            <Trash2 className="size-3" />
            Clear wishlist
          </button>
        )}
      </div>

      {!ready || loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="skeleton h-40 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="border py-20 text-center" style={{ borderColor: "var(--line)" }}>
          <Heart className="mx-auto size-8 text-[var(--muted)]" strokeWidth={1} />
          <p className="mt-5 font-[family-name:var(--font-display)] text-3xl">Nothing saved yet</p>
          <p className="mx-auto mt-3 max-w-[38ch] text-sm leading-relaxed text-[var(--muted)]">
            Tap the heart on any piece to keep it here. Your wishlist stays with this browser.
          </p>
          <Link href="/shop" className="btn btn-solid btn-sm mt-7">
            Browse the catalogue
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-4 border p-4" style={{ borderColor: "var(--line)" }}>
              <Link href={`/products/${item.slug}`} className="shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt={item.name} className="h-24 w-20 object-cover" style={{ background: "var(--surface)" }} width={80} height={96} />
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/products/${item.slug}`} className="text-[0.92rem] font-medium hover:text-[var(--accent)]">
                  {item.name}
                </Link>
                <p className="mt-1 text-[0.74rem] text-[var(--muted)]">
                  {item.material}
                  {item.stock === 0 ? " · Made to order" : ""}
                </p>
                <p className="mt-1.5 text-[0.86rem] font-semibold">{money(item.price)}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="btn btn-solid btn-sm"
                  onClick={() => {
                    addLine({
                      productId: item.id,
                      slug: item.slug,
                      name: item.name,
                      image: item.image,
                      price: item.price,
                      quantity: 1,
                      maxQuantity: Math.max(1, item.stock || 5),
                    });
                    remove(item.id);
                    toast(`${item.name} moved to your bag`, "success");
                    setCartOpen(true);
                  }}
                >
                  <ShoppingBag className="size-3.5" strokeWidth={1.4} />
                  Move to bag
                </button>
                <button
                  type="button"
                  onClick={() => {
                    remove(item.id);
                    toast("Removed from wishlist");
                  }}
                  className="grid size-9 place-items-center border"
                  style={{ borderColor: "var(--line-strong)" }}
                  aria-label={`Remove ${item.name} from wishlist`}
                >
                  <Trash2 className="size-3.5" strokeWidth={1.4} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
