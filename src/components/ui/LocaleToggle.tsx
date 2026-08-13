"use client";

import { useLocale } from "@/lib/i18n/locale-context";
import type { Locale } from "@/lib/i18n/dictionaries";

export function LocaleToggle() {
  const { locale, setLocale, t } = useLocale();

  const options: Locale[] = ["en", "tr"];

  return (
    <div
      className="inline-flex items-center rounded-md border border-border bg-elevated p-0.5 font-mono text-xs"
      role="group"
      aria-label={t.ui.language}
    >
      {options.map((opt) => {
        const active = locale === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => setLocale(opt)}
            className={`min-h-9 min-w-9 rounded px-2.5 py-1.5 uppercase transition-colors ${
              active
                ? "bg-accent-soft text-accent"
                : "text-fg-dim hover:text-foreground"
            }`}
            aria-pressed={active}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}
