"use client";

import { Section, SectionHeading } from "@/components/ui/Section";
import { useLocale } from "@/lib/i18n/locale-context";

export function CurrentlyBuilding() {
  const { t } = useLocale();

  return (
    <Section id="building" className="border-y border-border/60 bg-elevated/30">
      <SectionHeading
        title={t.building.title}
        subtitle={t.building.subtitle}
        eyebrow="// now"
      />
      <ol className="space-y-5">
        {t.building.items.map((item, index) => (
          <li key={item} className="flex gap-4 border-t border-border pt-5 first:border-t-0 first:pt-0">
            <span className="font-mono text-xs text-accent">
              {String(index + 1).padStart(2, "0")}
            </span>
            <p className="text-sm leading-relaxed text-fg-muted">{item}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
