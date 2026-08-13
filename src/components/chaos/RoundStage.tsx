"use client";

import { useEffect, useRef, useState } from "react";
import { RevealErrorBoundary } from "@/components/chaos/RevealErrorBoundary";
import { RevealPanel } from "@/components/chaos/RevealPanel";
import type { ChaosRound, ChaosSnapshot } from "@/lib/chaos-types";
import { useLocale } from "@/lib/i18n/locale-context";

export function DrawingCanvas({
  isDrawer,
  constraint,
  strokes,
  onStroke,
}: {
  isDrawer: boolean;
  constraint: ChaosRound["drawConstraint"];
  strokes: NonNullable<ChaosRound["strokes"]>;
  onStroke: (stroke: {
    points: { x: number; y: number }[];
    color: string;
  }) => void;
}) {
  const { t } = useLocale();
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const points = useRef<{ x: number; y: number }[]>([]);

  const constraintLabel =
    constraint === "left_only"
      ? t.games.chaos.constraintLeft
      : constraint === "flipped"
        ? t.games.chaos.constraintFlipped
        : t.games.chaos.constraintNormal;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#0d141c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (const s of strokes) {
      ctx.strokeStyle = s.color || "#3db8a8";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      s.points.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    }
  }, [strokes, constraint]);

  function pos(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = ref.current!;
    const rect = canvas.getBoundingClientRect();
    let x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    let y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    if (constraint === "flipped") {
      x = canvas.width - x;
      y = canvas.height - y;
    }
    return { x, y };
  }

  return (
    <div className="space-y-2">
      <p className="font-mono text-[11px] text-warn uppercase">
        {t.games.chaos.constraint}: {constraintLabel}
      </p>
      <canvas
        ref={ref}
        width={640}
        height={360}
        className={`w-full max-h-[50vh] rounded-xl border border-border bg-[#0d141c] ${
          constraint === "flipped" ? "scale-y-[-1]" : ""
        } ${isDrawer ? "touch-none" : "pointer-events-none opacity-90"}`}
        onPointerDown={(e) => {
          if (!isDrawer) return;
          drawing.current = true;
          points.current = [pos(e)];
        }}
        onPointerMove={(e) => {
          if (!isDrawer || !drawing.current) return;
          const p = pos(e);
          if (constraint === "left_only") {
            const last = points.current[points.current.length - 1];
            if (last && p.x > last.x) return;
          }
          points.current.push(p);
          const canvas = ref.current!;
          const ctx = canvas.getContext("2d")!;
          ctx.strokeStyle = "#3db8a8";
          ctx.lineWidth = 3;
          ctx.lineCap = "round";
          const a = points.current[points.current.length - 2]!;
          const b = points.current[points.current.length - 1]!;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }}
        onPointerUp={() => {
          if (!isDrawer || !drawing.current) return;
          drawing.current = false;
          if (points.current.length > 1) {
            onStroke({ points: points.current, color: "#3db8a8" });
          }
          points.current = [];
        }}
      />
    </div>
  );
}

export function RoundStage({
  snap,
  locale,
  userId,
  onAction,
}: {
  snap: ChaosSnapshot;
  locale: "en" | "tr";
  userId: string;
  onAction: (action: Record<string, unknown>) => void;
}) {
  const { t } = useLocale();
  const round = snap.room.round;
  const [text, setText] = useState("");
  const [selected, setSelected] = useState<string>("");
  const [bet, setBet] = useState(1000);

  if (!round) return null;
  const q = round.question?.[locale];
  const priv = snap.private;

  if (round.reveal) {
    return (
      <RevealErrorBoundary fallbackTitle={t.games.chaos.reveal}>
        <RevealPanel
          reveal={round.reveal}
          locale={locale}
          title={t.games.chaos.reveal}
          options={round.options ?? round.heist?.options}
          players={snap.room.players}
          labels={{
            tie: t.games.chaos.tie,
            votedMost: t.games.chaos.votedMost,
            voteTally: t.games.chaos.voteTally,
            winningAnswer: t.games.chaos.winningAnswer,
            winners: t.games.chaos.winners,
            exploded: t.games.chaos.exploded,
            correctAnswer: t.games.chaos.correctAnswer,
            wordWas: t.games.chaos.wordWas,
            solved: t.games.chaos.solved,
            noAnswers: t.games.chaos.noAnswers,
          }}
        />
      </RevealErrorBoundary>
    );
  }

  switch (round.gameType) {
    case "who_is":
      return (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold sm:text-2xl">{q}</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
            {snap.room.players
              .filter((p) => p.id !== userId)
              .map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelected(p.id);
                    onAction({ targetId: p.id });
                  }}
                  className={`min-h-[4.5rem] rounded-xl border p-3 sm:p-4 ${
                    selected === p.id
                      ? "border-accent bg-accent-soft"
                      : "border-border bg-elevated/50"
                  }`}
                >
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.image}
                      alt=""
                      className="mx-auto mb-2 h-10 w-10 rounded-full sm:h-12 sm:w-12"
                      referrerPolicy="no-referrer"
                    />
                  ) : null}
                  <span className="text-sm">{p.name}</span>
                </button>
              ))}
          </div>
        </div>
      );

    case "brain_race":
    case "connection":
      return (
        <div className="space-y-4">
          {round.items ? (
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {round.items.map((item) => (
                <div
                  key={item}
                  className="rounded-xl border border-border bg-elevated/60 p-3 text-center text-base sm:p-4 sm:text-lg"
                >
                  {item}
                </div>
              ))}
            </div>
          ) : null}
          <h3 className="text-lg font-semibold sm:text-2xl">
            {round.prompt ?? q}
          </h3>
          <form
            className="flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              onAction({ answer: text });
              setText("");
            }}
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-h-12 flex-1 rounded-lg border border-border bg-background px-4 py-3 text-base sm:text-lg"
              placeholder={t.games.chaos.answer}
            />
            <button
              type="submit"
              className="min-h-12 rounded-lg bg-accent px-5 py-3 font-medium text-[#04110f]"
            >
              {t.games.chaos.send}
            </button>
          </form>
          {round.answersOrder?.length ? (
            <p className="font-mono text-xs text-fg-dim">
              {t.games.chaos.solved}: {round.answersOrder.length}
            </p>
          ) : null}
        </div>
      );

    case "general_chaos":
      return (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold sm:text-2xl">{q}</h3>
          <div className="grid gap-2 sm:grid-cols-2 sm:gap-3">
            {round.options?.map((opt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onAction({ optionIndex: i })}
                className="min-h-14 rounded-xl border border-border bg-elevated/60 p-4 text-left text-base hover:border-accent sm:p-5 sm:text-lg"
              >
                <span className="mr-2 font-mono text-accent">
                  {String.fromCharCode(65 + i)}
                </span>
                {opt[locale]}
              </button>
            ))}
          </div>
        </div>
      );

    case "the_liar":
      return (
        <div className="space-y-4">
          <div className="rounded-xl border border-accent/40 bg-accent-soft p-4">
            <p className="font-mono text-xs uppercase text-accent">
              {t.games.chaos.majorityHint}
            </p>
          </div>
          <h3 className="text-lg font-semibold sm:text-xl">{q}</h3>
          <form
            className="flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              onAction({ stage: "answer", text });
              setText("");
            }}
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-h-11 flex-1 rounded-lg border border-border bg-background px-3 py-2"
              placeholder={t.games.chaos.shortAnswer}
            />
            <button
              type="submit"
              className="min-h-11 rounded-lg bg-accent px-4 text-[#04110f]"
            >
              {t.games.chaos.answer}
            </button>
          </form>
          <div className="grid gap-2">
            {(round.liarAnswers ?? []).map((a) => (
              <div
                key={a.userId}
                className="rounded-lg border border-border bg-elevated/40 px-3 py-2 text-sm"
              >
                {snap.room.players.find((p) => p.id === a.userId)?.name}: {a.text}
              </div>
            ))}
          </div>
        </div>
      );

    case "bad_drawing": {
      const isDrawer = round.drawerId === userId;
      return (
        <div className="space-y-4">
          {isDrawer ? (
            <p className="text-lg">
              {t.games.chaos.drawLabel}:{" "}
              <span className="font-mono text-accent">{priv.word}</span>
            </p>
          ) : (
            <p className="text-fg-muted">{t.games.chaos.guessDrawing}</p>
          )}
          <DrawingCanvas
            isDrawer={isDrawer}
            constraint={round.drawConstraint}
            strokes={round.strokes ?? []}
            onStroke={(stroke) =>
              onAction({
                stage: "stroke",
                stroke: { ...stroke, userId },
              })
            }
          />
          {!isDrawer ? (
            <form
              className="flex flex-col gap-2 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                onAction({ stage: "guess", text });
                setText("");
              }}
            >
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-11 flex-1 rounded-lg border border-border bg-background px-3 py-2"
                placeholder={t.games.chaos.guess}
              />
              <button
                type="submit"
                className="min-h-11 rounded-lg bg-accent px-4 text-[#04110f]"
              >
                {t.games.chaos.guess}
              </button>
            </form>
          ) : null}
        </div>
      );
    }

    case "pass_bomb":
      return (
        <div className="space-y-4 text-center">
          <div className="text-6xl">💣</div>
          <p className="text-xl font-semibold">{round.category?.[locale]}</p>
          <p className="text-fg-muted">
            {t.games.chaos.bombOn}:{" "}
            {snap.room.players.find((p) => p.id === round.bombHolderId)?.name}
            {round.bombEndsAt
              ? ` · ${Math.max(0, Math.ceil((round.bombEndsAt - Date.now()) / 1000))}${t.ui.seconds}`
              : ""}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {(round.usedWords ?? []).map((w) => (
              <span
                key={w}
                className="rounded-full border border-border px-3 py-1 font-mono text-xs"
              >
                {w}
              </span>
            ))}
          </div>
          {round.bombHolderId === userId ? (
            <form
              className="mx-auto flex w-full max-w-md flex-col gap-2 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                onAction({ word: text });
                setText("");
              }}
            >
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-11 flex-1 rounded-lg border border-border bg-background px-3 py-2"
                placeholder={t.games.chaos.sayWord}
              />
              <button
                type="submit"
                className="min-h-11 rounded-lg bg-accent px-4 text-[#04110f]"
              >
                {t.games.chaos.pass}
              </button>
            </form>
          ) : null}
        </div>
      );

    case "duel": {
      const inDuel =
        round.duel &&
        (round.duel.a === userId || round.duel.b === userId);
      return (
        <div className="space-y-4 text-center">
          <p className="font-mono text-xs text-accent uppercase">
            {t.games.chaos.flagsDuel}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-base sm:gap-6 sm:text-lg">
            <span>
              {snap.room.players.find((p) => p.id === round.duel?.a)?.name}
            </span>
            <span className="text-danger">{t.games.chaos.vs}</span>
            <span>
              {snap.room.players.find((p) => p.id === round.duel?.b)?.name}
            </span>
          </div>
          {round.duel?.flagCode ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`https://flagcdn.com/w320/${round.duel.flagCode}.png`}
              alt=""
              className="mx-auto h-28 rounded-lg border border-border object-cover shadow-lg sm:h-40"
            />
          ) : null}
          {inDuel ? (
            <form
              className="mx-auto flex w-full max-w-md flex-col gap-2 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                onAction({ answer: text });
                setText("");
              }}
            >
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-11 flex-1 rounded-lg border border-border bg-background px-3 py-2"
                placeholder={t.games.chaos.countryName}
              />
              <button
                type="submit"
                className="min-h-11 rounded-lg bg-accent px-4 text-[#04110f]"
              >
                {t.games.chaos.answer}
              </button>
            </form>
          ) : (
            <p className="text-sm text-fg-dim">{t.games.chaos.spectatingDuel}</p>
          )}
        </div>
      );
    }

    case "escape":
      return (
        <div className="space-y-4">
          <pre className="overflow-auto rounded-xl border border-border bg-elevated/70 p-3 font-mono text-base leading-relaxed sm:p-4 sm:text-lg">
            {round.prompt}
          </pre>
          <div className="space-y-2">
            {snap.room.players.map((p) => {
              const prog = round.escapeProgress?.[p.id] ?? 0;
              return (
                <div key={p.id}>
                  <div className="mb-1 flex justify-between text-xs text-fg-muted">
                    <span>{p.name}</span>
                    <span>{prog}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-accent transition-all"
                      style={{ width: `${prog}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <form
            className="flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              onAction({ answer: text, progress: 90 });
              setText("");
            }}
          >
            <input
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                onAction({ progress: Math.min(80, e.target.value.length * 10) });
              }}
              className="min-h-11 flex-1 rounded-lg border border-border bg-background px-3 py-2"
              placeholder={t.games.chaos.solve}
            />
            <button
              type="submit"
              className="min-h-11 rounded-lg bg-accent px-4 text-[#04110f]"
            >
              {t.games.chaos.escape}
            </button>
          </form>
        </div>
      );

    case "the_heist": {
      const isFinalist = round.heist?.finalists.includes(userId);
      const finalists = (round.heist?.finalists ?? [])
        .map((id) => snap.room.players.find((p) => p.id === id))
        .filter(Boolean);
      return (
        <div className="space-y-4">
          <p className="font-mono text-xs text-accent uppercase">
            {t.games.chaos.finalHeist}
          </p>
          <h3 className="text-xl font-semibold sm:text-2xl">
            {round.heist?.question?.[locale]}
          </h3>
          {!isFinalist ? (
            <div className="space-y-3">
              <p className="text-fg-muted">{t.games.chaos.watchingFinalists}</p>
              <ul className="space-y-2">
                {finalists.map((p) => (
                  <li
                    key={p!.id}
                    className="rounded-lg border border-border bg-background/40 px-3 py-2 text-sm"
                  >
                    👑 {p!.name}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <>
              <label className="block text-sm text-fg-muted">
                {t.games.chaos.betLabel}
                <input
                  type="range"
                  min={0}
                  max={5000}
                  step={100}
                  value={bet}
                  onChange={(e) => setBet(Number(e.target.value))}
                  className="mt-2 w-full"
                />
                <span className="font-mono text-accent">{bet}</span>
              </label>
              <button
                type="button"
                onClick={() => onAction({ stage: "bet", bet })}
                className="min-h-11 w-full rounded-md border border-border px-3 py-2 text-sm sm:w-auto"
              >
                {t.games.chaos.lockBet}
              </button>
              <div className="grid gap-3 sm:grid-cols-2">
                {round.heist?.options?.map((opt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() =>
                      onAction({ stage: "answer", optionIndex: i })
                    }
                    className="min-h-14 rounded-xl border border-border bg-elevated/60 p-4 text-left hover:border-accent"
                  >
                    {opt[locale]}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      );
    }

    default:
      return <p className="text-fg-muted">{t.games.chaos.loadingRound}</p>;
  }
}
