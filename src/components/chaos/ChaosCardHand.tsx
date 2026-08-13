"use client";

import type { ChaosPlayer } from "@/lib/chaos-types";
import { useLocale } from "@/lib/i18n/locale-context";

const CARD_INFO: Record<string, { icon: string; en: string; tr: string }> = {
  FREEZE: { icon: "🧊", en: "Freeze a player 5s", tr: "Bir oyuncuyu 5 sn dondur" },
  SWAP: { icon: "🔄", en: "Swap 20% score", tr: "%20 skor takası" },
  PEEK: { icon: "👁️", en: "Peek a secret", tr: "Bir sırrı gör" },
  SHIELD: { icon: "🛡️", en: "Block one hit", tr: "Bir saldırıyı engelle" },
  DOUBLE: { icon: "✖️", en: "Double next points", tr: "Sonraki puanı x2" },
  BOMB: { icon: "💣", en: "Mark bomb target", tr: "Hedefe bomba koy" },
  CHAOS: { icon: "🎲", en: "+200 chaos boost", tr: "+200 kaos boost" },
};

export function ChaosCardHand({
  card,
  players,
  onUse,
}: {
  card: string | null;
  players: ChaosPlayer[];
  onUse: (targetId?: string) => void;
}) {
  const { t, locale } = useLocale();

  if (!card) {
    return (
      <div className="rounded-xl border border-dashed border-border p-4 text-center font-mono text-xs text-fg-dim">
        {t.games.chaos.noCard}
      </div>
    );
  }
  const info = CARD_INFO[card] ?? { icon: "❓", en: card, tr: card };
  const needsTarget = ["FREEZE", "SWAP", "PEEK", "BOMB"].includes(card);

  return (
    <div className="rounded-xl border border-accent/30 bg-gradient-to-br from-accent-soft to-transparent p-4">
      <p className="font-mono text-[11px] tracking-widest text-accent uppercase">
        {t.games.chaos.chaosCard}
      </p>
      <div className="mt-3 flex items-center gap-3">
        <span className="text-3xl">{info.icon}</span>
        <div>
          <p className="font-semibold text-foreground">{card}</p>
          <p className="text-xs text-fg-muted">
            {locale === "tr" ? info.tr : info.en}
          </p>
        </div>
      </div>
      {needsTarget ? (
        <div className="mt-3 flex max-h-28 flex-wrap gap-2 overflow-y-auto">
          {players.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onUse(p.id)}
              className="min-h-10 rounded-md border border-border bg-background/60 px-3 py-2 text-xs hover:border-accent"
            >
              {p.name}
            </button>
          ))}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onUse()}
          className="mt-3 min-h-11 w-full rounded-md bg-accent px-3 py-2.5 text-sm font-medium text-[#04110f]"
        >
          {t.games.chaos.useCard}
        </button>
      )}
    </div>
  );
}
