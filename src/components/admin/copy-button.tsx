"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** Copies an image reference so it can be pasted into a product's media field. */
export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="link-line flex items-center gap-1 text-[0.6rem] uppercase tracking-[0.14em] text-[var(--accent)]"
    >
      {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
      {copied ? "Copied" : label}
    </button>
  );
}
