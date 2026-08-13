"use client";

import Link from "next/link";
import { securityCategories, securityWriteups } from "@/data/security";
import { Section, SectionHeading } from "@/components/ui/Section";
import { WipBadge } from "@/components/ui/WipBadge";
import { useLocale } from "@/lib/i18n/locale-context";

export default function SecurityPage() {
  const { locale, t } = useLocale();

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
        title={t.security.title}
        subtitle={t.security.subtitle}
        eyebrow="// /security"
      />

      <div className="mb-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {securityCategories.map((cat) => (
          <div
            key={cat.id}
            className="rounded-lg border border-border bg-elevated/40 p-4"
          >
            <h3 className="text-sm font-semibold text-foreground">
              {cat.title[locale]}
            </h3>
            <p className="mt-2 text-sm text-fg-muted">{cat.description[locale]}</p>
          </div>
        ))}
      </div>

      {securityWriteups.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/20 p-8 text-center">
          <div className="mb-4 flex justify-center">
            <WipBadge label={t.wip.badge} />
          </div>
          <p className="text-sm text-fg-muted">{t.security.empty}</p>
          <p className="mt-3 font-mono text-xs text-fg-dim">
            /security/linux-server-hardening
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {securityWriteups.map((post) => (
            <li key={post.slug}>
              <Link
                href={`/security/${post.slug}`}
                className="block rounded-lg border border-border p-4 hover:border-accent/40"
              >
                <h3 className="font-semibold text-foreground">
                  {post.title[locale]}
                </h3>
                <p className="mt-1 text-sm text-fg-muted">{post.summary[locale]}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
