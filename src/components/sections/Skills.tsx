"use client";

import { skills } from "@/data/skills";
import { Section, SectionHeading } from "@/components/ui/Section";
import { useLocale } from "@/lib/i18n/locale-context";

export function Skills() {
  const { locale, t } = useLocale();

  return (
    <Section id="skills" className="border-y border-border/60 bg-elevated/30">
      <SectionHeading
        title={t.skills.title}
        subtitle={t.skills.subtitle}
        eyebrow="// stack"
      />
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((group) => (
          <div key={group.id}>
            <h3 className="mb-3 font-mono text-xs tracking-widest text-accent uppercase">
              {group.title[locale]}
            </h3>
            <ul className="space-y-1.5">
              {group.items.map((item) => (
                <li key={item} className="text-sm text-fg-muted">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
