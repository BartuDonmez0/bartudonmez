"use client";

import { experience } from "@/data/experience";
import { Section, SectionHeading } from "@/components/ui/Section";
import { useLocale } from "@/lib/i18n/locale-context";

export function Experience() {
  const { locale, t } = useLocale();
  const items = [...experience].sort((a, b) => a.priority - b.priority);

  return (
    <Section id="experience" className="border-y border-border/60 bg-elevated/30">
      <SectionHeading
        title={t.experience.title}
        subtitle={t.experience.subtitle}
        eyebrow="// experience"
      />
      <ol className="space-y-0">
        {items.map((item, index) => (
          <li
            key={item.id}
            className="grid gap-4 border-t border-border py-8 first:border-t-0 first:pt-0 md:grid-cols-[200px_1fr]"
          >
            <div>
              <p className="font-mono text-xs text-fg-dim">
                {String(index + 1).padStart(2, "0")}
              </p>
              <p className="mt-2 text-sm text-fg-muted">{item.period[locale]}</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">
                {item.role[locale]}
              </h3>
              <p className="mt-1 text-sm text-accent">{item.org}</p>
              <ul className="mt-4 space-y-2 text-sm leading-relaxed text-fg-muted">
                {item.bullets[locale].map((bullet) => (
                  <li key={bullet} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
