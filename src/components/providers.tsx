"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ThemeProvider } from "next-themes";
import { I18nProvider } from "@/lib/i18n/provider";
import type { Locale } from "@/lib/i18n/config";

/* ────────────────────────────────────────────────────────────────
   Cart, wishlist, UI panels and toasts.
   Everything persists to localStorage so guests keep their selection
   across routes and refreshes; nothing here pretends to be a server.
   ──────────────────────────────────────────────────────────────── */

export interface CartLine {
  key: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  variantId?: string;
  variantName?: string;
  quantity: number;
  maxQuantity: number;
}

export interface CartTotals {
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
  freeShippingRemaining: number;
  qualifiesForFreeShipping: boolean;
}

interface CartContextValue {
  lines: CartLine[];
  totals: CartTotals;
  ready: boolean;
  addLine: (line: Omit<CartLine, "key">) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeLine: (key: string) => void;
  clearCart: () => void;
}

interface WishlistContextValue {
  ids: string[];
  ready: boolean;
  has: (id: string) => boolean;
  toggle: (id: string) => boolean;
  remove: (id: string) => void;
  clear: () => void;
}

interface UIContextValue {
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  toast: (message: string, tone?: "default" | "success" | "error") => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const WishlistContext = createContext<WishlistContextValue | null>(null);
const UIContext = createContext<UIContextValue | null>(null);

const CART_KEY = "ajs.cart.v1";
const WISH_KEY = "ajs.wishlist.v1";

/* Delivery within Oman, in baisa: complimentary above 20 OMR, otherwise 500
   baisa flat. These mirror the store settings the console edits and the
   /api/orders route re-prices with — keep all three in step. */
const FREE_SHIPPING_DEFAULT = 20000;
const FLAT_SHIPPING_DEFAULT = 500;

function readJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function lineKey(productId: string, variantId?: string) {
  return variantId ? `${productId}::${variantId}` : productId;
}

export function getShippingRules() {
  return {
    threshold: FREE_SHIPPING_DEFAULT,
    flat: FLAT_SHIPPING_DEFAULT,
  };
}

export function computeTotals(lines: CartLine[]): CartTotals {
  const { threshold, flat } = getShippingRules();
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const qualifiesForFreeShipping = subtotal >= threshold;
  const shipping = subtotal === 0 || qualifiesForFreeShipping ? 0 : flat;
  return {
    count,
    subtotal,
    shipping,
    total: subtotal + shipping,
    freeShippingRemaining: Math.max(0, threshold - subtotal),
    qualifiesForFreeShipping,
  };
}

/**
 * Locale is passed in from the server layout — the resolved value for this
 * request, not something this client tree guesses at hydration time.
 */
export function Providers({ children, locale }: { children: ReactNode; locale: Locale }) {
  return (
    <I18nProvider locale={locale}>
      <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        enableSystem
        disableTransitionOnChange={false}
        storageKey="ajs.theme"
      >
        <CartProvider>
          <WishlistProvider>
            <UIProvider>{children}</UIProvider>
          </WishlistProvider>
        </CartProvider>
      </ThemeProvider>
    </I18nProvider>
  );
}

function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLines(readJSON<CartLine[]>(CART_KEY, []));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(CART_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const addLine = useCallback((incoming: Omit<CartLine, "key">) => {
    const key = lineKey(incoming.productId, incoming.variantId);
    setLines((current) => {
      const existing = current.find((line) => line.key === key);
      if (existing) {
        return current.map((line) =>
          line.key === key
            ? {
                ...line,
                quantity: Math.min(line.quantity + incoming.quantity, Math.max(1, line.maxQuantity)),
              }
            : line,
        );
      }
      return [...current, { ...incoming, key }];
    });
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setLines((current) =>
      quantity <= 0
        ? current.filter((line) => line.key !== key)
        : current.map((line) =>
            line.key === key
              ? { ...line, quantity: Math.min(quantity, Math.max(1, line.maxQuantity)) }
              : line,
          ),
    );
  }, []);

  const removeLine = useCallback((key: string) => {
    setLines((current) => current.filter((line) => line.key !== key));
  }, []);

  const clearCart = useCallback(() => setLines([]), []);

  const totals = useMemo(() => computeTotals(lines), [lines]);

  const value = useMemo(
    () => ({ lines, totals, ready, addLine, updateQuantity, removeLine, clearCart }),
    [lines, totals, ready, addLine, updateQuantity, removeLine, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setIds(readJSON<string[]>(WISH_KEY, []));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(WISH_KEY, JSON.stringify(ids));
  }, [ids, ready]);

  // keep multiple tabs in sync
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === WISH_KEY) setIds(readJSON<string[]>(WISH_KEY, []));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const has = useCallback((id: string) => ids.includes(id), [ids]);

  const toggle = useCallback((id: string) => {
    let added = false;
    setIds((current) => {
      if (current.includes(id)) {
        added = false;
        return current.filter((value) => value !== id);
      }
      added = true;
      return [...current, id];
    });
    return added;
  }, []);

  const remove = useCallback((id: string) => {
    setIds((current) => current.filter((value) => value !== id));
  }, []);

  const clear = useCallback(() => setIds([]), []);

  const value = useMemo(
    () => ({ ids, ready, has, toggle, remove, clear }),
    [ids, ready, has, toggle, remove, clear],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

interface Toast {
  id: number;
  message: string;
  tone: "default" | "success" | "error";
}

function UIProvider({ children }: { children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);

  const toast = useCallback((message: string, tone: "default" | "success" | "error" = "default") => {
    const id = ++counter.current;
    setToasts((current) => [...current.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  // Lock the page behind full-screen panels.
  useEffect(() => {
    const open = cartOpen || searchOpen || menuOpen;
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [cartOpen, searchOpen, menuOpen]);

  const value = useMemo(
    () => ({ cartOpen, setCartOpen, searchOpen, setSearchOpen, menuOpen, setMenuOpen, toast }),
    [cartOpen, searchOpen, menuOpen, toast],
  );

  return (
    <UIContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[120] flex flex-col items-center gap-2 px-4 pb-5 sm:items-end sm:pr-6"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            className="animate-fade-up pointer-events-auto flex w-full max-w-sm items-start gap-3 border px-4 py-3 text-sm shadow-lg backdrop-blur-md"
            style={{
              background: "var(--card)",
              borderColor: item.tone === "error" ? "#a1453f" : item.tone === "success" ? "var(--accent)" : "var(--line-strong)",
              color: "var(--ink)",
            }}
          >
            <span
              aria-hidden
              className="mt-1.5 size-1.5 shrink-0 rounded-full"
              style={{
                background:
                  item.tone === "error" ? "#a1453f" : item.tone === "success" ? "var(--accent)" : "var(--muted)",
              }}
            />
            <p className="leading-relaxed">{item.message}</p>
          </div>
        ))}
      </div>
    </UIContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <Providers>");
  return context;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used inside <Providers>");
  return context;
}

export function useUI() {
  const context = useContext(UIContext);
  if (!context) throw new Error("useUI must be used inside <Providers>");
  return context;
}
