"use client";

import type { ChaosPlayer } from "@/lib/chaos-types";
import { useLocale } from "@/lib/i18n/locale-context";

export function Scoreboard({ players }: { players: ChaosPlayer[] }) {
  const { t } = useLocale();
  const ranked = [...players].sort((a, b) => b.score - a.score);
  return (
    <div className="rounded-xl border border-border bg-elevated/70 p-3 sm:p-4">
      <p className="mb-3 font-mono text-[11px] tracking-widest text-accent uppercase">
        {t.games.chaos.scoreboard}
      </p>
      <ol className="max-h-64 space-y-2 overflow-y-auto sm:max-h-none">
        {ranked.map((p, i) => (
          <li
            key={p.id}
            className="flex items-center gap-2 rounded-lg border border-border/60 bg-background/40 px-2.5 py-2 sm:gap-3 sm:px-3"
          >
            <span className="w-4 shrink-0 font-mono text-xs text-fg-dim sm:w-5">
              {i + 1}
            </span>
            {p.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.image}
                alt=""
                className="h-7 w-7 shrink-0 rounded-full border border-border sm:h-8 sm:w-8"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs sm:h-8 sm:w-8">
                {p.name.slice(0, 1)}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                {p.name}
              </p>
              <p className="font-mono text-[10px] text-fg-dim">
                {p.isBot
                  ? t.games.chaos.bot
                  : p.connected
                    ? t.games.chaos.online
                    : t.games.chaos.away}
                {p.hasCard ? ` · ${t.games.chaos.hasCard}` : ""}
              </p>
            </div>
            <span className="shrink-0 font-mono text-sm text-accent tabular-nums">
              {p.score}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
