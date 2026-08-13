"use client";

import { achievements } from "@/data/achievements";
import { Section, SectionHeading } from "@/components/ui/Section";
import { useLocale } from "@/lib/i18n/locale-context";

export function Achievements() {
  const { locale, t } = useLocale();

  return (
    <Section id="achievements">
      <SectionHeading
        title={t.achievements.title}
        subtitle={t.achievements.subtitle}
        eyebrow="// achievements"
      />
      <ul className="space-y-4">
        {achievements.map((item) => (
          <li
            key={item.id}
            className="border-l-2 border-accent/60 bg-elevated/40 py-4 pl-5"
          >
            <h3 className="text-base font-semibold text-foreground sm:text-lg">
              {item.title[locale]}
            </h3>
            <p className="mt-1 text-sm text-fg-muted">{item.detail[locale]}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
