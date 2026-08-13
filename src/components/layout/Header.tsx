"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AuthButton } from "@/components/auth/AuthButton";
import { LocaleToggle } from "@/components/ui/LocaleToggle";
import { useLocale } from "@/lib/i18n/locale-context";

const links = [
  { href: "/#about", key: "about" as const },
  { href: "/#experience", key: "experience" as const },
  { href: "/#projects", key: "projects" as const },
  { href: "/games", key: "games" as const },
  { href: "/news", key: "news" as const },
  { href: "/#contact", key: "contact" as const },
];

export function Header() {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors ${
        scrolled
          ? "border-border bg-[#070b10]/90 backdrop-blur-md"
          : "border-transparent bg-transparent"
      }`}
    >
      <div className="section-wrap section-pad flex h-14 items-center justify-between gap-3 sm:h-16 sm:gap-4">
        <Link
          href="/"
          className="shrink-0 font-mono text-sm tracking-tight text-foreground transition-colors hover:text-accent"
        >
          bartu<span className="text-accent">@</span>donmez
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-2.5 py-1.5 text-sm text-fg-muted transition-colors hover:bg-muted hover:text-foreground"
            >
              {t.nav[link.key]}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <AuthButton />
          <LocaleToggle />
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-elevated text-fg-muted lg:hidden"
            aria-expanded={open}
            aria-label={t.nav.menu}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{t.nav.menu}</span>
            <span aria-hidden className="font-mono text-lg leading-none">
              {open ? "×" : "≡"}
            </span>
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-border bg-elevated lg:hidden">
          <nav className="section-wrap section-pad flex flex-col gap-1 py-3">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="min-h-11 rounded-md px-3 py-3 text-base text-fg-muted hover:bg-muted hover:text-foreground"
              >
                {t.nav[link.key]}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
