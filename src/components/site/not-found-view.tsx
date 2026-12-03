import Link from "next/link";
import { Monogram } from "@/components/brand/marks";

/** Shared 404 presentation for the storefront and any nested boundaries. */
export function NotFoundView() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-20 text-center">
      <Monogram className="size-12 text-[var(--accent)]" />
      <p className="eyebrow mb-3 mt-7 text-[var(--accent)]">404 — not found</p>
      <h1 className="display-xl max-w-[18ch]">This page has left the studio.</h1>
      <p className="lede mx-auto mt-4 text-center">
        The link may be old, or the piece may have been retired. Everything currently available is a few steps away.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn btn-solid btn-sm">
          Shop all jewellery
        </Link>
        <Link href="/" className="btn btn-ghost btn-sm">
          Return home
        </Link>
      </div>
    </div>
  );
}
