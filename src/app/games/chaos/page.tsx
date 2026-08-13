"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { PlayerAvatarGrid } from "@/components/chaos/PlayerAvatarGrid";
import { Section } from "@/components/ui/Section";
import { getChaosSocket } from "@/lib/chaos-socket";
import type { ChaosPlayer, ChaosRoom } from "@/lib/chaos-types";
import { useLocale } from "@/lib/i18n/locale-context";

type OnlineUser = {
  id: string;
  name: string;
  email: string;
  image?: string;
};

export default function ChaosLobbyPage() {
  const { data: session, status } = useSession();
  const { t } = useLocale();
  const router = useRouter();
  const [online, setOnline] = useState<OnlineUser[]>([]);
  const [rooms, setRooms] = useState<ChaosRoom[]>([]);
  const [error, setError] = useState("");
  const [connected, setConnected] = useState(false);
  const [name, setName] = useState("Chaos Lab");
  const [password, setPassword] = useState("");
  const [joinPass, setJoinPass] = useState<Record<string, string>>({});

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
    if (status === "unauthenticated") {
      router.replace("/login?callbackUrl=/games/chaos");
    }
  }, [status, router]);

  useEffect(() => {
    if (!user) return;
    const socket = getChaosSocket();
    socket.connect();
    const onConnect = () => {
      setConnected(true);
      socket.emit("auth", user, (res: {
        ok: boolean;
        online?: OnlineUser[];
        rooms?: ChaosRoom[];
        error?: string;
      }) => {
        if (!res?.ok) {
          setError(res?.error ?? t.ui.authFailed);
          return;
        }
        setOnline(res.online ?? []);
        setRooms(res.rooms ?? []);
      });
    };
    const onLobby = (payload: { online: OnlineUser[]; rooms: ChaosRoom[] }) => {
      setOnline(payload.online ?? []);
      setRooms(payload.rooms ?? []);
    };
    socket.on("connect", onConnect);
    socket.on("lobby:update", onLobby);
    socket.on("disconnect", () => setConnected(false));
    if (socket.connected) onConnect();
    return () => {
      socket.off("connect", onConnect);
      socket.off("lobby:update", onLobby);
    };
  }, [user, t.ui.authFailed]);

  function createRoom(e: FormEvent) {
    e.preventDefault();
    getChaosSocket().emit(
      "room:create",
      { name, password, maxPlayers: 10 },
      (res: { ok: boolean; room?: ChaosRoom; error?: string }) => {
        if (!res.ok || !res.room) {
          setError(res.error ?? t.games.chaos.createFailed);
          return;
        }
        router.push(`/games/chaos/${res.room.id}`);
      },
    );
  }

  function joinRoom(roomId: string) {
    getChaosSocket().emit(
      "room:join",
      { roomId, password: joinPass[roomId] ?? "" },
      (res: { ok: boolean; room?: ChaosRoom; error?: string }) => {
        if (!res.ok || !res.room) {
          setError(res.error ?? t.games.chaos.joinFailed);
          return;
        }
        router.push(`/games/chaos/${roomId}`);
      },
    );
  }

  function deleteRoom(roomId: string) {
    getChaosSocket().emit(
      "room:delete",
      { roomId },
      (res: { ok: boolean; error?: string }) => {
        if (!res.ok) {
          setError(res.error ?? t.games.chaos.deleteFailed);
          return;
        }
        setRooms((prev) => prev.filter((r) => r.id !== roomId));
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

  const onlineAsPlayers: ChaosPlayer[] = online.map((u) => ({
    ...u,
    connected: true,
    score: 0,
    cardUsed: false,
    hasCard: false,
  }));

  return (
    <Section>
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link
          href="/games"
          className="font-mono text-xs text-fg-dim hover:text-accent"
        >
          {t.games.chaos.backGames}
        </Link>
        <span className="font-mono text-[11px] text-fg-dim">
          {connected ? t.games.chaos.wsOnline : t.games.chaos.wsConnecting}
        </span>
      </div>

      <div className="mb-8 overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-[#1a0a0a] via-elevated to-[#0a1a18] p-5 sm:mb-10 sm:p-8">
        <p className="font-mono text-[11px] tracking-[0.2em] text-danger uppercase sm:text-xs sm:tracking-[0.25em]">
          {t.games.chaos.durationHint}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
          🎮 CHAOS ROOM
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-fg-muted sm:text-base">
          {t.games.chaos.lobbySubtitle}
        </p>
      </div>

      {error ? (
        <p className="mb-4 rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:gap-8">
        <form
          onSubmit={createRoom}
          className="space-y-4 rounded-2xl border border-border bg-elevated/60 p-4 sm:p-6"
        >
          <h2 className="font-mono text-xs tracking-widest text-accent uppercase">
            {t.games.chaos.createRoom}
          </h2>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.games.chaos.roomName}
            className="min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
          />
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.games.chaos.roomPassword}
            className="min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2"
          />
          <button
            type="submit"
            className="min-h-12 w-full rounded-lg bg-accent py-3 font-medium text-[#04110f]"
          >
            {t.games.chaos.createCta}
          </button>
          <p className="text-xs text-fg-dim">{t.games.chaos.minPlayers}</p>
        </form>

        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-elevated/60 p-4 sm:p-6">
            <h2 className="mb-4 font-mono text-xs tracking-widest text-accent uppercase">
              {t.games.chaos.onlineUsers}
            </h2>
            <PlayerAvatarGrid players={onlineAsPlayers} />
          </div>

          <div className="rounded-2xl border border-border bg-elevated/60 p-4 sm:p-6">
            <h2 className="mb-4 font-mono text-xs tracking-widest text-accent uppercase">
              {t.games.chaos.openRooms}
            </h2>
            <ul className="space-y-3">
              {rooms.map((room) => (
                <li
                  key={room.id}
                  className="rounded-xl border border-border bg-background/50 p-3 sm:p-4"
                >
                  <div className="flex justify-between gap-2">
                    <p className="font-semibold">{room.name}</p>
                    <span className="font-mono text-xs text-fg-dim">
                      {room.playerCount}/{room.maxPlayers}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="password"
                      value={joinPass[room.id] ?? ""}
                      onChange={(e) =>
                        setJoinPass((s) => ({ ...s, [room.id]: e.target.value }))
                      }
                      placeholder={t.games.chaos.roomPassword}
                      className="min-h-11 flex-1 rounded-md border border-border bg-background px-2 py-1.5 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => joinRoom(room.id)}
                      className="min-h-11 rounded-md border border-accent/40 px-4 py-2 text-sm text-accent"
                    >
                      {t.games.chaos.join}
                    </button>
                    {user && room.hostId === user.id ? (
                      <button
                        type="button"
                        onClick={() => deleteRoom(room.id)}
                        className="min-h-11 rounded-md border border-danger/40 px-4 py-2 text-sm text-danger"
                      >
                        {t.games.chaos.deleteRoom}
                      </button>
                    ) : null}
                  </div>
                </li>
              ))}
              {rooms.length === 0 ? (
                <li className="text-sm text-fg-dim">{t.games.chaos.noRooms}</li>
              ) : null}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}
