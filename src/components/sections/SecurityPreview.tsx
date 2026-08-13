"use client";

import Link from "next/link";
import { securityCategories } from "@/data/security";
import { ButtonLink } from "@/components/ui/Button";
import { Section, SectionHeading } from "@/components/ui/Section";
import { useLocale } from "@/lib/i18n/locale-context";

export function SecurityPreview() {
  const { locale, t } = useLocale();

  return (
    <Section id="security" className="border-y border-border/60 bg-elevated/30">
      <SectionHeading
        title={t.security.title}
        subtitle={t.security.subtitle}
        eyebrow="// security"
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {securityCategories.map((cat) => (
          <Link
            key={cat.id}
            href="/security"
            className="rounded-lg border border-border bg-background/40 p-4 transition-colors hover:border-accent/40 hover:bg-muted/40"
          >
            <h3 className="text-sm font-semibold text-foreground">
              {cat.title[locale]}
            </h3>
            <p className="mt-2 text-sm text-fg-muted">{cat.description[locale]}</p>
          </Link>
        ))}
      </div>
      <div className="mt-8">
        <ButtonLink href="/security" variant="secondary">
          {t.security.cta}
        </ButtonLink>
      </div>
    </Section>
  );
}
