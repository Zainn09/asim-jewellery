"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Dual-theme control. Renders a fixed-size shell before hydration so the
 * header never shifts, then swaps to the live toggle.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = mounted ? resolvedTheme !== "light" : true;

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to ivory light theme" : "Switch to obsidian dark theme"}
      title={isDark ? "Light theme" : "Dark theme"}
      className={cn(
        "group relative grid size-10 place-items-center text-current transition-colors",
        "hover:text-[var(--accent)]",
        className,
      )}
    >
      <span className="relative block size-[18px]">
        <Sun
          aria-hidden
          className={cn(
            "absolute inset-0 size-[18px] transition-all duration-500",
            isDark ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100",
          )}
          strokeWidth={1.4}
        />
        <Moon
          aria-hidden
          className={cn(
            "absolute inset-0 size-[18px] transition-all duration-500",
            isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0",
          )}
          strokeWidth={1.4}
        />
      </span>
    </button>
  );
}
