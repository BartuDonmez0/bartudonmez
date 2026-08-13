"use client";

import type { ChaosPlayer } from "@/lib/chaos-types";

export function PlayerAvatarGrid({
  players,
  selectedId,
  onSelect,
  highlightId,
  disabledIds = [],
}: {
  players: ChaosPlayer[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  highlightId?: string;
  disabledIds?: string[];
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {players.map((p) => {
        const disabled = disabledIds.includes(p.id);
        const active = selectedId === p.id;
        const hot = highlightId === p.id;
        return (
          <button
            key={p.id}
            type="button"
            disabled={!onSelect || disabled}
            onClick={() => onSelect?.(p.id)}
            className={`flex flex-col items-center gap-2 rounded-xl border p-4 transition ${
              active
                ? "border-accent bg-accent-soft"
                : hot
                  ? "border-danger/50 bg-danger/10"
                  : "border-border bg-elevated/50 hover:border-accent/40"
            } ${disabled ? "opacity-40" : ""} ${onSelect ? "cursor-pointer" : "cursor-default"}`}
          >
            {p.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.image}
                alt=""
                className="h-14 w-14 rounded-full border border-border object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-lg">
                {p.name.slice(0, 1)}
              </span>
            )}
            <span className="text-center text-sm font-medium">{p.name}</span>
          </button>
        );
      })}
    </div>
  );
}
