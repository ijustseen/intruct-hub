"use client";

import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";
import { Container } from "@/components/container";
import { ThemeToggle } from "@/components/theme-toggle";
import { GitHubIcon, MenuIcon, CloseIcon } from "@/components/icons";
import { navLinks, siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Header() {
  const [revealed, setRevealed] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const hero = document.getElementById("top");
      const isPastVoid = hero
        ? hero.getBoundingClientRect().top <= window.innerHeight * 0.35
        : window.scrollY > window.innerHeight * 2.75;
      setRevealed(isPastVoid);
      if (!isPastVoid || window.innerWidth >= 1024) {
        setOpen(false);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      aria-hidden={!revealed}
      inert={!revealed}
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-all duration-500 ease-out",
        revealed
          ? "translate-y-0 border-card-border bg-background/80 opacity-100 backdrop-blur-xl"
          : "pointer-events-none -translate-y-full border-transparent bg-transparent opacity-0",
      )}
    >
      <Container className="flex h-16 items-center justify-between">
        <a
          href="#top"
          className="rounded-lg outline-offset-4 transition-opacity hover:opacity-80"
          aria-label="Intruct home"
        >
          <Logo />
        </a>

        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={siteConfig.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="hidden h-9 items-center gap-2 rounded-xl border border-card-border px-3.5 text-sm font-medium text-muted transition-colors hover:text-foreground hover:border-foreground/30 sm:inline-flex"
          >
            <GitHubIcon className="h-[18px] w-[18px]" />
            GitHub
          </a>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-card-border text-muted transition-colors hover:text-foreground lg:hidden"
          >
            {open ? (
              <CloseIcon className="h-5 w-5" />
            ) : (
              <MenuIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </Container>

      {/* Mobile menu */}
      <div
        inert={!open}
        className={cn(
          "border-t border-card-border bg-background/95 backdrop-blur-xl transition-all duration-300 lg:hidden",
          open
            ? "max-h-[calc(100svh-4rem)] overflow-y-auto"
            : "max-h-0 overflow-hidden border-t-0",
        )}
      >
        <Container className="flex flex-col gap-1 py-4">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-xl px-3 py-3 text-base font-medium text-muted transition-colors hover:bg-subtle hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
          <a
            href={siteConfig.github}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="mt-1 inline-flex items-center gap-2 rounded-xl px-3 py-3 text-base font-medium text-muted transition-colors hover:bg-subtle hover:text-foreground"
          >
            <GitHubIcon className="h-5 w-5" />
            GitHub
          </a>
        </Container>
      </div>
    </header>
  );
}
