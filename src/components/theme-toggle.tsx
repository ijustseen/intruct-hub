"use client";

import { MoonIcon, SunIcon } from "@/components/icons";

export function ThemeToggle() {
  function toggle() {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle theme"
      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-card-border text-muted transition-colors hover:border-foreground/30 hover:text-foreground"
    >
      <MoonIcon className="h-[18px] w-[18px] block dark:hidden" />
      <SunIcon className="h-[18px] w-[18px] hidden dark:block" />
    </button>
  );
}
