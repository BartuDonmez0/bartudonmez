"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { Section, SectionHeading } from "@/components/ui/Section";
import { useLocale } from "@/lib/i18n/locale-context";

export default function GamesPage() {
  const { t } = useLocale();
  const { status } = useSession();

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
        title={t.games.title}
        subtitle={t.games.subtitle}
        eyebrow="// /games"
      />

      <Link
        href="/games/chaos"
        className="group block max-w-3xl overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-[#1a0808] via-elevated to-[#071816] p-5 transition hover:border-accent/40 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] tracking-widest text-danger uppercase">
              {t.games.chaos.tag}
            </p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight group-hover:text-accent sm:text-3xl">
              🎮 CHAOS ROOM
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-fg-muted">
              {t.games.chaos.blurb}
            </p>
          </div>
          <span className="rounded-full border border-accent/30 bg-accent-soft px-3 py-1 font-mono text-xs text-accent">
            {t.games.chaos.gamesCount}
          </span>
        </div>
        <p className="mt-6 font-mono text-xs text-fg-dim">
          {status === "authenticated"
            ? t.games.chaos.ready
            : t.games.chaos.needAuth}
        </p>
      </Link>
    </Section>
  );
}
