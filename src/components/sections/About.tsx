"use client";

import { Section, SectionHeading } from "@/components/ui/Section";
import { useLocale } from "@/lib/i18n/locale-context";

const interests = [
  "Cloud Computing",
  "DevOps",
  "Backend Engineering",
  "Linux & Server Administration",
  "Networking",
  "Cybersecurity",
  "Artificial Intelligence",
  "Distributed Systems",
  "Containerization",
  "Infrastructure",
  "System Security",
];

export function About() {
  const { t } = useLocale();

  return (
    <Section id="about">
      <SectionHeading title={t.about.title} eyebrow="// about" />
      <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4 text-base leading-relaxed text-fg-muted">
          {t.about.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <div>
          <p className="mb-4 font-mono text-xs tracking-widest text-fg-dim uppercase">
            {t.about.interestsTitle}
          </p>
          <ul className="flex flex-wrap gap-2">
            {interests.map((item) => (
              <li
                key={item}
                className="rounded-md border border-border bg-elevated px-2.5 py-1 text-sm text-fg-muted"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
