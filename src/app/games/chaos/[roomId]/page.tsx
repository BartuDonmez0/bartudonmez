"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";
import { ChaosCardHand } from "@/components/chaos/ChaosCardHand";
import { RoundIntroSplash } from "@/components/chaos/RoundIntroSplash";
import { RoundStage } from "@/components/chaos/RoundStage";
import { Scoreboard } from "@/components/chaos/Scoreboard";
import { TimerRing } from "@/components/chaos/TimerRing";
import { Section } from "@/components/ui/Section";
import { getChaosSocket } from "@/lib/chaos-socket";
import type { ChaosSnapshot } from "@/lib/chaos-types";
import { useLocale } from "@/lib/i18n/locale-context";

export default function ChaosRoomPage() {
  const params = useParams<{ roomId: string }>();
  const roomId = params.roomId;
  const { data: session, status } = useSession();
  const { t, locale } = useLocale();
  const router = useRouter();
  const [snap, setSnap] = useState<ChaosSnapshot | null>(null);
  const [error, setError] = useState("");
  const [, setTick] = useState(0);

  const user = useMemo(() => {
    if (!session?.user?.email || !session.user.id) return null;
    return {
      id: session.user.id,
      name: session.user.name ?? session.user.email,
      email: session.user.email,
      image: session.user.image ?? undefined,
    };
  }, [session]);

  useEffect(() => {
    const id = window.setInterval(() => setTick((x) => x + 1), 400);
    return () => window.clearInterval(id);
  }, []);

  // If timer expired but reveal never arrived (API restart mid-match), nudge server
  useEffect(() => {
    if (!snap?.room.round || snap.room.round.reveal) return;
    const endsAt = snap.room.round.endsAt;
    if (!endsAt || endsAt > Date.now() - 1500) return;
    if (snap.room.phase !== "playing" && snap.room.phase !== "heist") return;

    setError(t.games.chaos.stuckRecovering);
    getChaosSocket().emit(
      "room:nudge",
      { roomId },
      (res: { ok?: boolean; lost?: boolean; error?: string }) => {
        if (res?.lost || res?.error?.includes("lost")) {
          setError(t.games.chaos.matchLost);
          return;
        }
        if (!res?.ok) {
          setError(res?.error ?? t.games.chaos.matchLost);
        }
      },
    );
  }, [
    snap?.room.round?.endsAt,
    snap?.room.round?.reveal,
    snap?.room.phase,
    roomId,
    t.games.chaos.stuckRecovering,
    t.games.chaos.matchLost,
  ]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(`/login?callbackUrl=/games/chaos/${roomId}`);
    }
  }, [status, router, roomId]);

  useEffect(() => {
    if (!user || !roomId) return;
    const socket = getChaosSocket();
    socket.connect();
    const auth = () => socket.emit("auth", user);
    const onUpdate = (payload: ChaosSnapshot) => {
      if (payload?.room?.id === roomId) setSnap(payload);
    };
    const onDeleted = (payload: { roomId: string }) => {
      if (payload.roomId !== roomId) return;
      setError(t.games.chaos.deletedHint);
      router.replace("/games/chaos");
    };
    const onKicked = (payload: { roomId: string }) => {
      if (payload.roomId !== roomId) return;
      setError(t.games.chaos.kickedHint);
      router.replace("/games/chaos");
    };
    socket.on("connect", auth);
    socket.on("room:update", onUpdate);
    socket.on("room:deleted", onDeleted);
    socket.on("room:kicked", onKicked);
    if (socket.connected) auth();
    return () => {
      socket.off("connect", auth);
      socket.off("room:update", onUpdate);
      socket.off("room:deleted", onDeleted);
      socket.off("room:kicked", onKicked);
    };
  }, [user, roomId, router, t.games.chaos.deletedHint, t.games.chaos.kickedHint]);

  function start() {
    getChaosSocket().emit(
      "match:start",
      { roomId },
      (res: { ok: boolean; error?: string }) => {
        if (!res.ok) setError(res.error ?? t.games.chaos.startFailed);
      },
    );
  }

  function action(a: Record<string, unknown>) {
    getChaosSocket().emit(
      "round:action",
      { roomId, action: a },
      (res: { ok: boolean; error?: string }) => {
        if (!res.ok) {
          const msg = res.error ?? t.games.chaos.actionFailed;
          if (/already answered/i.test(msg)) return;
          setError(msg);
        }
      },
    );
  }

  function useCard(targetId?: string) {
    getChaosSocket().emit(
      "card:use",
      { roomId, targetId },
      (res: { ok: boolean; error?: string }) => {
        if (!res.ok) setError(res.error ?? t.games.chaos.cardFailed);
      },
    );
  }

  function addBots(count: number) {
    getChaosSocket().emit(
      "room:addBots",
      { roomId, count },
      (res: { ok: boolean; error?: string }) => {
        if (!res.ok) setError(res.error ?? t.games.chaos.botsFailed);
      },
    );
  }

  function kick(targetId: string) {
    getChaosSocket().emit(
      "room:kick",
      { roomId, targetId },
      (res: { ok: boolean; error?: string }) => {
        if (!res.ok) setError(res.error ?? t.games.chaos.kickFailed);
      },
    );
  }

  function deleteRoom() {
    getChaosSocket().emit(
      "room:delete",
      { roomId },
      (res: { ok: boolean; error?: string }) => {
        if (!res.ok) {
          setError(res.error ?? t.games.chaos.deleteFailed);
          return;
        }
        router.replace("/games/chaos");
      },
    );
  }

  if (!user || status === "loading") {
    return (
      <Section>
        <p className="font-mono text-sm text-fg-dim">{t.games.chaos.loading}</p>
      </Section>
    );
  }

  if (!snap) {
    return (
      <Section>
        <Link
          href="/games/chaos"
          className="font-mono text-xs text-fg-dim"
        >
          {t.games.chaos.backLobby}
        </Link>
        <p className="mt-6 text-fg-muted">{t.games.chaos.waitingRoom}</p>
      </Section>
    );
  }

  const { room } = snap;
  const isHost = room.hostId === user.id;
  const showIntro = room.phase === "intro";
  const ranked = [...room.players].sort((a, b) => b.score - a.score);

  return (
    <Section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-6">
        <Link
          href="/games/chaos"
          className="font-mono text-xs text-fg-dim hover:text-accent"
        >
          {t.games.chaos.backLobby}
        </Link>
        <div className="flex items-center gap-3">
          <span className="max-w-[10rem] truncate font-mono text-xs text-fg-dim sm:max-w-none">
            {room.name} · {room.phase}
          </span>
          <TimerRing endsAt={room.round?.endsAt} label={t.ui.seconds} />
        </div>
      </div>

      {error ? <p className="mb-4 text-sm text-danger">{error}</p> : null}

      {showIntro && room.round ? (
        <RoundIntroSplash
          icon={room.round.icon}
          title={room.round.title}
          locale={locale}
        />
      ) : null}

      {room.phase === "podium" || room.phase === "ended" ? (
        <div className="fade-up rounded-2xl border border-accent/40 bg-elevated/70 p-5 text-center sm:p-8">
          <p className="text-5xl">🏆</p>
          <h2 className="mt-4 text-2xl font-semibold sm:text-3xl">
            {t.games.chaos.podium}
          </h2>
          <ol className="mx-auto mt-6 max-w-md space-y-3 text-left">
            {ranked.slice(0, 3).map((p, i) => (
              <li
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-border bg-background/50 px-4 py-3"
              >
                <span>
                  {i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"} {p.name}
                </span>
                <span className="font-mono text-accent">{p.score}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_280px] lg:gap-6">
          <div className="order-2 space-y-4 lg:order-1">
            {room.phase === "lobby" ? (
              <div className="rounded-2xl border border-border bg-elevated/60 p-4 sm:p-6">
                <h2 className="text-xl font-semibold sm:text-2xl">{room.name}</h2>
                <p className="mt-2 text-sm text-fg-muted">
                  {t.games.chaos.waitStart}
                </p>
                <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
                  {room.players.map((p) => (
                    <div
                      key={p.id}
                      className="relative rounded-xl border border-border bg-background/40 p-3 text-center sm:p-4"
                    >
                      {p.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.image}
                          alt=""
                          className="mx-auto h-10 w-10 rounded-full sm:h-12 sm:w-12"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-muted text-sm sm:h-12 sm:w-12">
                          {p.isBot ? "🤖" : p.name.slice(0, 1)}
                        </span>
                      )}
                      <p className="mt-2 truncate text-sm">{p.name}</p>
                      {p.isBot ? (
                        <p className="font-mono text-[10px] text-fg-dim">
                          {t.games.chaos.bot}
                        </p>
                      ) : null}
                      {isHost && p.id !== user.id ? (
                        <button
                          type="button"
                          onClick={() => kick(p.id)}
                          className="mt-2 text-[11px] text-danger hover:underline"
                        >
                          {t.games.chaos.kick}
                        </button>
                      ) : null}
                    </div>
                  ))}
                </div>
                {isHost ? (
                  <div className="mt-6 space-y-3">
                    <p className="font-mono text-[11px] tracking-widest text-accent uppercase">
                      {t.games.chaos.manageRoom}
                    </p>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => addBots(1)}
                        className="min-h-11 flex-1 rounded-lg border border-border px-3 py-2 text-sm hover:border-accent"
                      >
                        {t.games.chaos.addBot}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          addBots(Math.max(1, 5 - room.players.length))
                        }
                        disabled={room.players.length >= 5}
                        className="min-h-11 flex-1 rounded-lg border border-border px-3 py-2 text-sm hover:border-accent disabled:opacity-40"
                      >
                        {t.games.chaos.addBotsFill}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={start}
                      className="min-h-12 w-full rounded-lg bg-accent py-3 font-medium text-[#04110f]"
                    >
                      {t.games.chaos.start}
                    </button>
                    <button
                      type="button"
                      onClick={deleteRoom}
                      className="min-h-11 w-full rounded-lg border border-danger/40 py-2 text-sm text-danger"
                    >
                      {t.games.chaos.deleteRoom}
                    </button>
                  </div>
                ) : null}
              </div>
            ) : room.round ? (
              <div className="rounded-2xl border border-border bg-elevated/60 p-4 sm:p-6">
                <div className="mb-4 flex items-center gap-3">
                  <span className="text-2xl sm:text-3xl">{room.round.icon}</span>
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-accent uppercase">
                      {t.games.chaos.round} {room.round.index + 1}/
                      {room.playlist.length}
                    </p>
                    <h2 className="truncate text-xl font-semibold sm:text-2xl">
                      {room.round.title[locale]}
                    </h2>
                  </div>
                </div>
                <RoundStage
                  snap={snap}
                  locale={locale}
                  userId={user.id}
                  onAction={action}
                />
              </div>
            ) : (
              <RoundIntroSplash
                icon="🎮"
                title={{
                  en: t.games.chaos.getReady,
                  tr: t.games.chaos.getReady,
                }}
                locale={locale}
              />
            )}
          </div>

          <aside className="order-1 space-y-4 lg:order-2">
            <Scoreboard players={room.players} />
            <ChaosCardHand
              card={snap.myCard}
              players={room.players.filter((p) => p.id !== user.id)}
              onUse={useCard}
            />
            {snap.private.peekTargetAnswer ? (
              <p className="rounded-lg border border-border p-3 font-mono text-xs text-accent">
                {t.games.chaos.peek}: {snap.private.peekTargetAnswer}
              </p>
            ) : null}
          </aside>
        </div>
      )}
    </Section>
  );
}
