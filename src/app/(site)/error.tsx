"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Monogram } from "@/components/brand/marks";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-20 text-center">
      <Monogram className="size-12 text-[var(--accent)]" />
      <p className="eyebrow mb-3 mt-7 text-[var(--accent)]">Something interrupted</p>
      <h1 className="display-xl max-w-[20ch]">The page could not be prepared.</h1>
      <p className="lede mx-auto mt-4 text-center">
        This is on our side. Try again — if it keeps happening, the studio would like to hear about it.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-solid btn-sm">
          Try again
        </button>
        <Link href="/contact" className="btn btn-ghost btn-sm">
          Contact the studio
        </Link>
      </div>
    </div>
  );
}
