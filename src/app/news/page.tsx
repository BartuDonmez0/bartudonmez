"use client";

import Link from "next/link";
import { Section, SectionHeading } from "@/components/ui/Section";
import { WipBadge } from "@/components/ui/WipBadge";
import { useLocale } from "@/lib/i18n/locale-context";

export default function NewsPage() {
  const { t } = useLocale();

  return (
    <Section>
      <div className="mb-6">
        <Link
          href="/"
          className="font-mono text-xs text-fg-dim transition-colors hover:text-accent"
        >
          {t.ui.backHome}
        </Link>
      </div>
      <SectionHeading
        title={t.news.title}
        subtitle={t.news.subtitle}
        eyebrow="// /news"
      />
      <div className="max-w-2xl rounded-lg border border-dashed border-border bg-elevated/40 p-8">
        <WipBadge label={t.news.status} />
        <p className="mt-5 text-base leading-relaxed text-fg-muted">{t.news.body}</p>
      </div>
    </Section>
  );
}
