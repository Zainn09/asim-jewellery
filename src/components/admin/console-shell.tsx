"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BookOpen,
  Boxes,
  ChartNoAxesCombined,
  Database,
  Image as ImageIcon,
  Images,
  Layers,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Package,
  Settings,
  ShoppingCart,
  Users,
  Store,
  Tag,
  X,
} from "lucide-react";
import { Monogram } from "@/components/brand/marks";
import { ThemeToggle } from "@/components/ui/theme-toggle";

import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview", icon: ChartNoAxesCombined },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/media", label: "Images", icon: Images },
  { href: "/admin/collections", label: "Collections", icon: Layers },
  { href: "/admin/categories", label: "Categories", icon: Tag },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/journal", label: "Journal", icon: BookOpen },
  { href: "/admin/content", label: "Homepage", icon: ImageIcon },
  { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
  { href: "/admin/subscribers", label: "Subscribers", icon: Mail },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function ConsoleShell({
  admin,
  storage,
  children,
}: {
  admin: { name: string; email: string; role: string };
  storage: { kind: string; description: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 py-5">
        <Link href="/admin" className="flex items-center gap-2.5">
          <Monogram className="size-7 text-[var(--accent)]" />
          <span>
            <span className="block font-[family-name:var(--font-display)] text-[0.95rem] leading-none tracking-[0.34em]">ASIM</span>
            <span className="mt-1 block text-[0.46rem] uppercase tracking-[0.26em] text-[var(--muted)]">Studio console</span>
          </span>
        </Link>
        <button type="button" onClick={() => setOpen(false)} className="grid size-8 place-items-center lg:hidden" aria-label="Close menu">
          <X className="size-4" strokeWidth={1.4} />
        </button>
      </div>

      <nav aria-label="Console" className="flex-1 overflow-y-auto px-3 py-2">
        <ul className="space-y-0.5">
          {NAV.map((item) => {
            const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 text-[0.82rem] transition-colors",
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "text-[var(--ink-soft)] hover:bg-[var(--surface)] hover:text-[var(--ink)]",
                  )}
                >
                  <item.icon className="size-4" strokeWidth={1.4} />
                  {item.label}
                  {active && <span className="ml-auto size-1 rounded-full bg-[var(--accent)]" aria-hidden />}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 border-t px-3 pt-4" style={{ borderColor: "var(--line)" }}>
          <Link href="/" target="_blank" className="flex items-center gap-2.5 py-2 text-[0.76rem] text-[var(--muted)] hover:text-[var(--accent)]">
            <Store className="size-3.5" strokeWidth={1.4} />
            View storefront
          </Link>
        </div>
      </nav>

      <div className="border-t px-4 py-4" style={{ borderColor: "var(--line)" }}>
        <div className="flex items-center gap-2 text-[0.64rem] text-[var(--muted)]">
          <Database className="size-3.5 text-[var(--accent)]" strokeWidth={1.4} />
          <span className="truncate">{storage.description}</span>
        </div>
        <p className="mt-1 text-[0.58rem] uppercase tracking-[0.16em] text-[var(--muted)]">driver: {storage.kind}</p>

        <div className="mt-4 flex items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full text-[0.66rem] font-bold" style={{ background: "var(--accent)", color: "var(--accent-ink)" }}>
            {admin.name.slice(0, 1)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.76rem]">{admin.name}</p>
            <p className="truncate text-[0.62rem] text-[var(--muted)]">{admin.role.toLowerCase()}</p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await fetch("/api/admin/logout", { method: "POST" });
              window.location.href = "/admin/login";
            }}
            className="grid size-8 place-items-center text-[var(--muted)] hover:text-[var(--ink)]"
            aria-label="Sign out"
          >
            <LogOut className="size-3.5" strokeWidth={1.4} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-deep)" }}>
      <div className="mx-auto flex max-w-[1680px]">
        <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 border-r lg:block" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
          {sidebar}
        </aside>

        <div className={cn("fixed inset-0 z-50 lg:hidden", open ? "pointer-events-auto" : "pointer-events-none")} aria-hidden={!open}>
          <div className={cn("absolute inset-0 bg-black/50 transition-opacity", open ? "opacity-100" : "opacity-0")} onClick={() => setOpen(false)} />
          <div
            className={cn("absolute inset-y-0 left-0 w-[86vw] max-w-[300px] border-r transition-transform duration-300", open ? "translate-x-0" : "-translate-x-full")}
            style={{ background: "var(--bg)", borderColor: "var(--line)" }}
          >
            {sidebar}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b px-4 py-3 sm:px-6" style={{ borderColor: "var(--line)", background: "color-mix(in srgb, var(--bg) 92%, transparent)", backdropFilter: "blur(10px)" }}>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setOpen(true)} className="grid size-9 place-items-center lg:hidden" aria-label="Open console menu">
                <Menu className="size-4.5" strokeWidth={1.4} />
              </button>
              <p className="text-[0.66rem] uppercase tracking-[0.18em] text-[var(--muted)]">
                {NAV.find((item) => (item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href)))?.label ?? "Console"}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <span className="mr-2 hidden items-center gap-1.5 text-[0.6rem] uppercase tracking-[0.14em] text-[var(--muted)] sm:flex">
                <Boxes className="size-3.5" strokeWidth={1.4} />
                {storage.kind}
              </span>
              <ThemeToggle />
            </div>
          </header>

          <main className="p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
