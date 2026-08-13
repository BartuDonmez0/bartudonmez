"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/locale-context";

export function Footer() {
  const { t } = useLocale();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border">
      <div className="section-wrap section-pad flex flex-col gap-4 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-sm text-foreground">{t.footer.rights}</p>
          <p className="mt-1 text-sm text-fg-dim">{t.footer.tagline}</p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-fg-muted">
          <Link href="/games" className="hover:text-accent">
            {t.nav.games}
          </Link>
          <Link href="/news" className="hover:text-accent">
            {t.nav.news}
          </Link>
          <Link href="/#contact" className="hover:text-accent">
            {t.nav.contact}
          </Link>
          <span className="text-fg-dim">© {year}</span>
        </div>
      </div>
    </footer>
  );
}
