"use client";

import type { LocaleText } from "@/lib/chaos-types";

type RevealLabels = {
  tie: string;
  votedMost: string;
  voteTally: string;
  winningAnswer: string;
  winners: string;
  exploded: string;
  correctAnswer: string;
  wordWas: string;
  solved: string;
  noAnswers: string;
};

export function RevealPanel({
  reveal,
  locale,
  title,
  labels,
  options,
  players = [],
}: {
  reveal: Record<string, unknown>;
  locale: "en" | "tr";
  title: string;
  labels: RevealLabels;
  options?: LocaleText[];
  players?: { id: string; name: string }[];
}) {
  const nameOf = (id: unknown) => {
    if (id == null || id === "") return "—";
    const sid = String(id);
    return players.find((p) => p.id === sid)?.name ?? sid;
  };

  const kind = detectKind(reveal);
  const tally = (reveal.tally ?? {}) as Record<string, number>;
  const tallyRows = Object.entries(tally).sort((a, b) => b[1] - a[1]);

  const correctText = (() => {
    const opt = reveal.correctOption as LocaleText | null | undefined;
    if (opt?.[locale]) return opt[locale];
    const idx = Number(reveal.correctIndex);
    if (Number.isFinite(idx) && options?.[idx]) return options[idx]![locale];
    return null;
  })();

  const explainText = (() => {
    if (!reveal.explain) return null;
    if (typeof reveal.explain === "object" && reveal.explain !== null) {
      return (reveal.explain as LocaleText)[locale];
    }
    return String(reveal.explain);
  })();

  const majorityLabel =
    reveal.majorityName != null && String(reveal.majorityName)
      ? String(reveal.majorityName)
      : nameOf(reveal.majorityId);

  const explodedLabel =
    reveal.explodedName != null && String(reveal.explodedName)
      ? String(reveal.explodedName)
      : nameOf(reveal.explodedId);

  const speedWinners = Array.isArray(reveal.winners)
    ? (reveal.winners as { name?: string; id?: string; answer?: string }[])
    : [];

  return (
    <div className="rounded-2xl border border-accent/30 bg-elevated/60 p-4 sm:p-6">
      <p className="font-mono text-xs text-accent uppercase">{title}</p>

      {kind === "who_is" ? (
        <div className="mt-4 space-y-4">
          {reveal.tied ? (
            <p className="text-lg text-warn">{labels.tie}</p>
          ) : (
            <p className="text-lg">
              <span className="text-fg-muted">{labels.votedMost}: </span>
              <span className="font-semibold text-accent">{majorityLabel}</span>
            </p>
          )}
          {Array.isArray(reveal.topNames) ? (
            <p className="text-sm text-fg-muted">
              {(reveal.topNames as string[]).join(" · ")}
            </p>
          ) : null}
          <ul className="space-y-2">
            {tallyRows.map(([key, n]) => (
              <li
                key={key}
                className="flex items-center justify-between rounded-lg border border-border bg-background/40 px-3 py-2 text-sm"
              >
                <span className="truncate pr-3">
                  {key.startsWith("bot_") || key.length > 20 ? nameOf(key) : key}
                </span>
                <span className="font-mono text-accent">{n}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {kind === "majority_answer" ? (
        <div className="mt-4 space-y-4">
          {reveal.tied ? (
            <p className="text-lg text-warn">{labels.tie}</p>
          ) : (
            <p className="text-lg">
              <span className="text-fg-muted">{labels.winningAnswer}: </span>
              <span className="font-semibold text-accent">
                {String(reveal.winningAnswer ?? labels.noAnswers)}
              </span>
            </p>
          )}
          {speedWinners.length ? (
            <ul className="space-y-1 text-sm">
              {speedWinners.map((w, i) => (
                <li key={(w.id ?? w.name ?? "w") + i}>
                  {w.name ?? nameOf(w.id)}
                  {w.answer ? (
                    <span className="text-fg-dim"> — {w.answer}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
          {tallyRows.length ? (
            <ul className="space-y-2">
              {tallyRows.map(([answer, n]) => (
                <li
                  key={answer}
                  className="flex items-center justify-between rounded-lg border border-border bg-background/40 px-3 py-2 text-sm"
                >
                  <span>{answer}</span>
                  <span className="font-mono text-accent">{n}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {kind === "trivia" || kind === "heist" ? (
        <div className="mt-4 space-y-3">
          <p className="text-lg">
            <span className="text-fg-muted">{labels.correctAnswer}: </span>
            <span className="font-semibold text-accent">
              {correctText ?? "—"}
            </span>
          </p>
          {explainText ? (
            <p className="text-sm leading-relaxed text-fg-muted">{explainText}</p>
          ) : null}
        </div>
      ) : null}

      {kind === "bomb" ? (
        <div className="mt-4 space-y-2">
          <p className="text-4xl">💥</p>
          <p className="text-lg">
            <span className="text-fg-muted">{labels.exploded}: </span>
            <span className="font-semibold text-danger">{explodedLabel}</span>
          </p>
        </div>
      ) : null}

      {kind === "drawing" ? (
        <div className="mt-4 space-y-2">
          <p className="text-lg">
            <span className="text-fg-muted">{labels.wordWas}: </span>
            <span className="font-semibold text-accent">
              {String(reveal.word ?? "—")}
            </span>
          </p>
          {reveal.solved ? (
            <p className="text-sm text-accent">{labels.solved}</p>
          ) : null}
        </div>
      ) : null}

      {kind === "speed" ? (
        <div className="mt-4 space-y-3">
          <p className="font-mono text-[11px] tracking-widest text-fg-dim uppercase">
            {labels.winners}
          </p>
          {speedWinners.length ? (
            <ol className="space-y-2">
              {speedWinners.map((w, i) => (
                <li
                  key={(w.id ?? w.name ?? "w") + i}
                  className="flex items-center gap-3 rounded-lg border border-border bg-background/40 px-3 py-2.5 text-sm"
                >
                  <span className="font-mono text-accent">
                    {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}.`}
                  </span>
                  <span className="font-medium">{w.name ?? nameOf(w.id)}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-fg-dim">{labels.noAnswers}</p>
          )}
        </div>
      ) : null}

      {!kind ? (
        <p className="mt-4 text-sm text-fg-muted">{labels.noAnswers}</p>
      ) : null}
    </div>
  );
}

function detectKind(reveal: Record<string, unknown>): string {
  const explicit = String(reveal.kind ?? "");
  if (explicit) return explicit;
  if ("explodedId" in reveal || "explodedName" in reveal) return "bomb";
  if ("winningAnswer" in reveal || reveal.mode === "majority")
    return "majority_answer";
  if ("majorityId" in reveal || "tally" in reveal) return "who_is";
  if ("correctIndex" in reveal && "explain" in reveal) return "trivia";
  if ("correctIndex" in reveal) return "heist";
  if ("word" in reveal) return "drawing";
  if (Array.isArray(reveal.winners)) return "speed";
  return "";
}
