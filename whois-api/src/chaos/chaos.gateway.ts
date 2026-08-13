import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { GAME_META } from "./content";
import { ChaosService } from "./chaos.service";
import type { OnlineUser } from "./types";

type AuthedSocket = Socket & { data: { user?: OnlineUser } };

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN?.split(",") ?? ["http://localhost:3000"],
    credentials: true,
  },
})
export class ChaosGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private timers = new Map<string, NodeJS.Timeout>();

  constructor(private readonly chaos: ChaosService) {}

  handleConnection(client: AuthedSocket) {
    client.emit("hello", { ok: true, game: "CHAOS_ROOM" });
  }

  handleDisconnect(client: AuthedSocket) {
    this.chaos.setOffline(client.id, client.data.user?.id);
    this.broadcastLobby();
  }

  private broadcastLobby() {
    this.server.emit("lobby:update", {
      online: this.chaos.listOnline(),
      rooms: this.chaos.listRooms(),
    });
  }

  private emitRoom(roomId: string) {
    const room = this.chaos.getRoom(roomId);
    if (!room) return;
    for (const p of room.players) {
      if (p.isBot) continue;
      this.server
        .to(`user:${p.id}`)
        .emit("room:update", this.chaos.snapshot(roomId, p.id));
    }
  }

  private scheduleBots(roomId: string) {
    const room = this.chaos.getRoom(roomId);
    if (!room?.round) return;
    const roundKey = `${room.roundIndex}:${room.round.gameType}`;
    for (const bot of room.players.filter((p) => p.isBot)) {
      const delay = 700 + Math.floor(Math.random() * 2200);
      this.schedule(`${roomId}:bot:${bot.id}:${roundKey}`, delay, () => {
        const acted = this.chaos.botAct(roomId, bot.id);
        if (acted) this.emitRoom(roomId);
      });
    }

    if (room.round.gameType === "pass_bomb") {
      this.schedule(`${roomId}:botbomb:${roundKey}`, 1500, () =>
        this.tickBombBots(roomId),
      );
    }
  }

  private tickBombBots(roomId: string) {
    const room = this.chaos.getRoom(roomId);
    if (!room?.round || room.round.gameType !== "pass_bomb") return;
    if ((room.round.endsAt ?? 0) <= Date.now()) return;
    const holder = room.players.find((p) => p.id === room.round?.bombHolderId);
    if (holder?.isBot) {
      this.chaos.botAct(roomId, holder.id);
      this.emitRoom(roomId);
    }
    this.schedule(`${roomId}:botbomb:tick`, 1800, () => this.tickBombBots(roomId));
  }

  private clearTimer(key: string) {
    const t = this.timers.get(key);
    if (t) clearTimeout(t);
    this.timers.delete(key);
  }

  private schedule(key: string, ms: number, fn: () => void) {
    this.clearTimer(key);
    this.timers.set(key, setTimeout(fn, ms));
  }

  /** If round timer already expired but reveal never fired (e.g. API restart), finish it. */
  private recoverStuckRoom(roomId: string) {
    const room = this.chaos.getRoom(roomId);
    if (!room?.round) return false;
    if (room.round.reveal) return false;
    if (room.phase !== "playing" && room.phase !== "heist") return false;
    const endsAt = room.round.endsAt ?? 0;
    if (endsAt > Date.now() + 800) return false;

    this.clearTimer(`${roomId}:round`);
    this.clearTimer(`${roomId}:bomb`);
    this.clearTimer(`${roomId}:botbomb:tick`);
    try {
      this.chaos.resolveRound(roomId);
      this.emitRoom(roomId);
      this.schedule(`${roomId}:next`, 2500, () => this.runRoundLifecycle(roomId));
      return true;
    } catch (e) {
      console.error("recoverStuckRoom failed", roomId, e);
      return false;
    }
  }

  private runRoundLifecycle(roomId: string) {
    const room = this.chaos.beginRound(roomId);
    if (!room) return;
    this.emitRoom(roomId);
    this.broadcastLobby();

    if (room.phase === "podium") {
      this.chaos.podium(roomId);
      this.emitRoom(roomId);
      return;
    }

    this.scheduleBots(roomId);

    const gameType = room.round!.gameType;
    const meta = GAME_META[gameType];
    const ms = meta.seconds * 1000;

    if (gameType === "bad_drawing") {
      this.schedule(`${roomId}:c1`, 5000, () => {
        this.chaos.advanceDrawConstraint(roomId);
        this.emitRoom(roomId);
      });
      this.schedule(`${roomId}:c2`, 10000, () => {
        this.chaos.advanceDrawConstraint(roomId);
        this.emitRoom(roomId);
      });
    }

    if (gameType === "pass_bomb") {
      const tickBomb = () => {
        const r = this.chaos.getRoom(roomId);
        if (!r?.round || r.round.gameType !== "pass_bomb") return;
        if ((r.round.endsAt ?? 0) <= Date.now()) return;
        this.chaos.bombExplode(roomId);
        this.emitRoom(roomId);
        this.schedule(`${roomId}:bomb`, 10_000, tickBomb);
      };
      this.schedule(`${roomId}:bomb`, 10_000, tickBomb);
    }

    this.schedule(`${roomId}:round`, ms, () => {
      this.clearTimer(`${roomId}:bomb`);
      this.clearTimer(`${roomId}:botbomb:tick`);
      try {
        this.chaos.resolveRound(roomId);
        this.emitRoom(roomId);
        this.schedule(`${roomId}:next`, 3500, () =>
          this.runRoundLifecycle(roomId),
        );
      } catch (e) {
        console.error("resolveRound failed", roomId, e);
        // Still advance so the match cannot soft-lock
        this.schedule(`${roomId}:next`, 1500, () =>
          this.runRoundLifecycle(roomId),
        );
      }
    });
  }

  @SubscribeMessage("auth")
  async onAuth(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody()
    body: { id: string; name: string; email: string; image?: string },
  ) {
    if (!body?.id || !body?.email) return { ok: false, error: "Invalid user" };
    const user: OnlineUser = {
      id: body.id,
      name: body.name || body.email,
      email: body.email,
      image: body.image,
    };
    client.data.user = user;
    await this.chaos.upsertUser(user);
    this.chaos.setOnline(client.id, user);
    await client.join(`user:${user.id}`);
    for (const room of this.chaos.listRoomsForUser(user.id)) {
      await client.join(`room:${room.id}`);
      const p = room.players.find((x) => x.id === user.id);
      if (p) p.connected = true;
      this.recoverStuckRoom(room.id);
      client.emit("room:update", this.chaos.snapshot(room.id, user.id));
    }
    this.broadcastLobby();
    return {
      ok: true,
      online: this.chaos.listOnline(),
      rooms: this.chaos.listRooms(),
    };
  }

  @SubscribeMessage("lobby:list")
  onLobby() {
    return {
      online: this.chaos.listOnline(),
      rooms: this.chaos.listRooms(),
    };
  }

  @SubscribeMessage("room:create")
  async onCreate(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody()
    body: { name: string; password: string; maxPlayers?: number },
  ) {
    const user = client.data.user;
    if (!user) return { ok: false, error: "Auth required" };
    try {
      const snap = await this.chaos.createRoom({
        user,
        name: body.name,
        password: body.password,
        maxPlayers: body.maxPlayers,
      });
      await client.join(`room:${snap!.room.id}`);
      this.broadcastLobby();
      this.emitRoom(snap!.room.id);
      return { ok: true, ...snap };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  }

  @SubscribeMessage("room:join")
  async onJoin(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: { roomId: string; password: string },
  ) {
    const user = client.data.user;
    if (!user) return { ok: false, error: "Auth required" };
    try {
      const snap = await this.chaos.joinRoom({
        user,
        roomId: body.roomId,
        password: body.password,
      });
      await client.join(`room:${body.roomId}`);
      this.broadcastLobby();
      this.emitRoom(body.roomId);
      return { ok: true, ...snap };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  }

  @SubscribeMessage("match:start")
  async onStart(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: { roomId: string },
  ) {
    const user = client.data.user;
    if (!user) return { ok: false, error: "Auth required" };
    try {
      await this.chaos.startMatch(body.roomId, user.id);
      this.emitRoom(body.roomId);
      // short intro then first round
      this.schedule(`${body.roomId}:intro`, 2500, () =>
        this.runRoundLifecycle(body.roomId),
      );
      return { ok: true };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  }

  @SubscribeMessage("round:action")
  onAction(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: { roomId: string; action: Record<string, unknown> },
  ) {
    const user = client.data.user;
    if (!user) return { ok: false, error: "Auth required" };
    try {
      this.chaos.submit(body.roomId, user.id, body.action ?? {});
      this.emitRoom(body.roomId);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  }

  @SubscribeMessage("room:nudge")
  onNudge(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: { roomId: string },
  ) {
    const user = client.data.user;
    if (!user) return { ok: false, error: "Auth required" };
    const room = this.chaos.getRoom(body.roomId);
    if (!room) {
      return { ok: false, error: "Room lost — return to lobby", lost: true };
    }
    if (!room.players.some((p) => p.id === user.id)) {
      return { ok: false, error: "Not in room" };
    }
    const recovered = this.recoverStuckRoom(body.roomId);
    this.emitRoom(body.roomId);
    return { ok: true, recovered };
  }

  @SubscribeMessage("card:use")
  onCard(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody()
    body: { roomId: string; targetId?: string; payload?: Record<string, unknown> },
  ) {
    const user = client.data.user;
    if (!user) return { ok: false, error: "Auth required" };
    try {
      this.chaos.useCard(body.roomId, user.id, {
        targetId: body.targetId,
        ...(body.payload ?? {}),
      });
      this.emitRoom(body.roomId);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  }

  @SubscribeMessage("room:addBots")
  async onAddBots(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: { roomId: string; count?: number },
  ) {
    const user = client.data.user;
    if (!user) return { ok: false, error: "Auth required" };
    try {
      const snap = await this.chaos.addBots(
        body.roomId,
        user.id,
        body.count ?? 1,
      );
      this.broadcastLobby();
      this.emitRoom(body.roomId);
      return { ok: true, ...snap };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  }

  @SubscribeMessage("room:kick")
  async onKick(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: { roomId: string; targetId: string },
  ) {
    const user = client.data.user;
    if (!user) return { ok: false, error: "Auth required" };
    try {
      const snap = await this.chaos.kickPlayer(
        body.roomId,
        user.id,
        body.targetId,
      );
      this.server.to(`user:${body.targetId}`).emit("room:kicked", {
        roomId: body.roomId,
      });
      this.broadcastLobby();
      this.emitRoom(body.roomId);
      return { ok: true, ...snap };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  }

  @SubscribeMessage("room:delete")
  async onDelete(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: { roomId: string },
  ) {
    const user = client.data.user;
    if (!user) return { ok: false, error: "Auth required" };
    try {
      const room = this.chaos.getRoom(body.roomId);
      const memberIds = room?.players.map((p) => p.id) ?? [];
      // clear scheduled timers for this room
      for (const key of [...this.timers.keys()]) {
        if (key.startsWith(`${body.roomId}:`)) this.clearTimer(key);
      }
      await this.chaos.deleteRoom(body.roomId, user.id);
      for (const id of memberIds) {
        this.server.to(`user:${id}`).emit("room:deleted", {
          roomId: body.roomId,
        });
      }
      this.broadcastLobby();
      return { ok: true };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  }
}
