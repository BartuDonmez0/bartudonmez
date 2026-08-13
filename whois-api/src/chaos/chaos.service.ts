import { Injectable } from "@nestjs/common";
import * as bcrypt from "bcryptjs";
import { PrismaService } from "../prisma.service";
import { isBotId, makeBotUser, pickRandom } from "./bots";
import {
  buildPlaylist,
  bombCategories,
  brainPuzzles,
  CHAOS_CARDS,
  connections,
  drawWords,
  duelFlags,
  escapePuzzles,
  GAME_META,
  heistQuestions,
  liarPrompts,
  pick,
  shuffle,
  triviaBank,
  whoIsQuestions,
  type ChaosCard,
  type GameType,
} from "./content";
import type {
  MatchState,
  OnlineUser,
  Player,
  RoomRuntime,
  RoundPrivate,
  RoundPublic,
  Stroke,
} from "./types";

@Injectable()
export class ChaosService {
  private online = new Map<string, OnlineUser>();
  private socketsByUser = new Map<string, Set<string>>();
  private rooms = new Map<string, RoomRuntime>();

  constructor(private readonly prisma: PrismaService) {}

  async upsertUser(user: OnlineUser) {
    await this.prisma.user.upsert({
      where: { id: user.id },
      create: {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
      },
      update: {
        email: user.email,
        name: user.name,
        image: user.image,
        lastSeenAt: new Date(),
      },
    });
  }

  setOnline(socketId: string, user: OnlineUser) {
    this.online.set(user.id, user);
    const set = this.socketsByUser.get(user.id) ?? new Set();
    set.add(socketId);
    this.socketsByUser.set(user.id, set);
  }

  setOffline(socketId: string, userId?: string) {
    if (!userId) return;
    const set = this.socketsByUser.get(userId);
    if (!set) return;
    set.delete(socketId);
    if (set.size === 0) {
      this.socketsByUser.delete(userId);
      this.online.delete(userId);
      for (const room of this.rooms.values()) {
        const p = room.players.find((x) => x.id === userId);
        if (p) p.connected = false;
      }
    }
  }

  listOnline() {
    return [...this.online.values()].sort((a, b) => a.name.localeCompare(b.name));
  }

  listRooms() {
    return [...this.rooms.values()]
      .filter((r) => r.phase === "lobby" || r.phase === "playing" || r.phase === "intro")
      .map((r) => this.publicRoom(r));
  }

  listRoomsForUser(userId: string) {
    return [...this.rooms.values()].filter((r) =>
      r.players.some((p) => p.id === userId),
    );
  }

  getRoom(id: string) {
    return this.rooms.get(id);
  }

  publicRoom(room: RoomRuntime) {
    return {
      id: room.id,
      name: room.name,
      hostId: room.hostId,
      maxPlayers: room.maxPlayers,
      phase: room.phase,
      playerCount: room.players.length,
      players: room.players.map((p) => ({
        id: p.id,
        name: p.name,
        email: p.email,
        image: p.image,
        connected: p.connected,
        score: p.score,
        cardUsed: p.cardUsed,
        hasCard: Boolean(p.card && !p.cardUsed),
        isBot: Boolean(p.isBot),
      })),
      playlist: room.playlist,
      roundIndex: room.roundIndex,
      round: room.round,
      matchId: room.matchId,
    };
  }

  snapshot(roomId: string, userId: string) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    const me = room.players.find((p) => p.id === userId);
    return {
      room: this.publicRoom(room),
      private: room.privateByUser[userId] ?? {},
      myCard: me && !me.cardUsed ? me.card : null,
      scores: Object.fromEntries(room.players.map((p) => [p.id, p.score])),
    };
  }

  async createRoom(input: {
    user: OnlineUser;
    name: string;
    password: string;
    maxPlayers?: number;
  }) {
    const maxPlayers = Math.min(10, Math.max(5, input.maxPlayers ?? 8));
    const passwordHash = await bcrypt.hash(input.password, 10);
    const db = await this.prisma.room.create({
      data: {
        name: input.name.trim().slice(0, 40),
        passwordHash,
        hostId: input.user.id,
        maxPlayers,
        members: { create: { userId: input.user.id, connected: true } },
      },
    });
    const room: RoomRuntime = {
      id: db.id,
      name: db.name,
      password: input.password,
      hostId: input.user.id,
      maxPlayers,
      players: [
        {
          ...input.user,
          connected: true,
          score: 0,
          cardUsed: false,
        },
      ],
      phase: "lobby",
      playlist: [],
      roundIndex: -1,
      privateByUser: {},
      submissions: {},
      createdAt: Date.now(),
    };
    this.rooms.set(room.id, room);
    return this.snapshot(room.id, input.user.id);
  }

  async joinRoom(input: {
    user: OnlineUser;
    roomId: string;
    password: string;
  }) {
    const room = this.rooms.get(input.roomId);
    if (!room) throw new Error("Room not found");
    if (room.phase !== "lobby") throw new Error("Match already started");
    if (room.players.length >= room.maxPlayers) throw new Error("Room full");
    const db = await this.prisma.room.findUnique({ where: { id: input.roomId } });
    if (!db) throw new Error("Room not found");
    if (!(await bcrypt.compare(input.password, db.passwordHash))) {
      throw new Error("Wrong password");
    }
    const existing = room.players.find((p) => p.id === input.user.id);
    if (existing) {
      existing.connected = true;
      Object.assign(existing, {
        name: input.user.name,
        image: input.user.image,
      });
    } else {
      room.players.push({
        ...input.user,
        connected: true,
        score: 0,
        cardUsed: false,
      });
      await this.prisma.roomMember.upsert({
        where: {
          roomId_userId: { roomId: room.id, userId: input.user.id },
        },
        create: { roomId: room.id, userId: input.user.id },
        update: { connected: true },
      });
    }
    return this.snapshot(room.id, input.user.id);
  }

  async addBots(roomId: string, hostId: string, count = 1) {
    const room = this.rooms.get(roomId);
    if (!room) throw new Error("Room not found");
    if (room.hostId !== hostId) throw new Error("Only host can add bots");
    if (room.phase !== "lobby") throw new Error("Match already started");
    const n = Math.min(Math.max(1, count), room.maxPlayers - room.players.length);
    if (n <= 0) throw new Error("Room full");

    const names = new Set(room.players.map((p) => p.name));
    for (let i = 0; i < n; i++) {
      const bot = makeBotUser(names);
      names.add(bot.name);
      await this.upsertUser(bot);
      room.players.push({
        ...bot,
        connected: true,
        score: 0,
        cardUsed: false,
        isBot: true,
      });
      await this.prisma.roomMember.upsert({
        where: {
          roomId_userId: { roomId: room.id, userId: bot.id },
        },
        create: { roomId: room.id, userId: bot.id },
        update: { connected: true },
      });
    }
    return this.snapshot(room.id, hostId);
  }

  async kickPlayer(roomId: string, hostId: string, targetId: string) {
    const room = this.rooms.get(roomId);
    if (!room) throw new Error("Room not found");
    if (room.hostId !== hostId) throw new Error("Only host can kick");
    if (room.phase !== "lobby") throw new Error("Match already started");
    if (targetId === hostId) throw new Error("Cannot kick yourself");
    const idx = room.players.findIndex((p) => p.id === targetId);
    if (idx < 0) throw new Error("Player not found");
    room.players.splice(idx, 1);
    await this.prisma.roomMember.deleteMany({
      where: { roomId, userId: targetId },
    });
    if (isBotId(targetId)) {
      await this.prisma.user.deleteMany({ where: { id: targetId } }).catch(() => undefined);
    }
    return this.snapshot(room.id, hostId);
  }

  async deleteRoom(roomId: string, hostId: string) {
    const room = this.rooms.get(roomId);
    if (!room) throw new Error("Room not found");
    if (room.hostId !== hostId) throw new Error("Only host can delete");
    this.clearTimers(room);
    const botIds = room.players.filter((p) => p.isBot).map((p) => p.id);
    this.rooms.delete(roomId);
    await this.prisma.room.delete({ where: { id: roomId } }).catch(() => undefined);
    if (botIds.length) {
      await this.prisma.user.deleteMany({ where: { id: { in: botIds } } }).catch(() => undefined);
    }
    return { ok: true as const };
  }

  botAct(roomId: string, botId: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room?.round) return false;
    const bot = room.players.find((p) => p.id === botId && p.isBot);
    if (!bot || this.isFrozen(bot)) return false;

    const type = room.round.gameType;
    const priv = room.privateByUser[botId] ?? {};
    const others = room.players.filter((p) => p.id !== botId);
    const smart = Math.random() < 0.72;

    try {
      switch (type) {
        case "who_is": {
          const target = pickRandom(others);
          if (!target) return false;
          this.submit(roomId, botId, { targetId: target.id });
          return true;
        }
        case "brain_race":
        case "connection":
        case "escape": {
          const secret = priv.secretAnswer;
          const answer =
            smart && secret != null
              ? String(typeof secret === "string" ? secret : secret.en)
              : "???";
          this.submit(roomId, botId, {
            answer,
            progress: smart ? 100 : 40,
          });
          return true;
        }
        case "general_chaos": {
          const correct = Number(room.submissions._correctIndex ?? 0);
          const options = room.round.options ?? [];
          const idx = smart
            ? correct
            : Math.floor(Math.random() * Math.max(options.length, 1));
          this.submit(roomId, botId, { optionIndex: idx });
          return true;
        }
        case "the_liar": {
          if (room.submissions[`liarans:${botId}`]) return false;
          const bank = [
            "Mantı",
            "Döner",
            "Simit",
            "Pizza",
            "Lahmacun",
            "Sushi",
            "Köfte",
          ];
          // Bias a few bots toward the same answer so majority can form
          const cluster = bank[0]!;
          const text =
            Math.random() < 0.55
              ? cluster
              : (pickRandom(bank) ?? cluster);
          this.submit(roomId, botId, { stage: "answer", text });
          return true;
        }
        case "bad_drawing": {
          if (room.round.drawerId === botId) {
            this.submit(roomId, botId, {
              stage: "stroke",
              stroke: {
                userId: botId,
                color: "#3db8a8",
                points: [
                  { x: 80 + Math.random() * 200, y: 80 + Math.random() * 120 },
                  { x: 200 + Math.random() * 200, y: 160 + Math.random() * 100 },
                  { x: 320 + Math.random() * 150, y: 220 + Math.random() * 80 },
                ],
              },
            });
            return true;
          }
          const word = String(room.submissions._word ?? "");
          this.submit(roomId, botId, {
            stage: "guess",
            text: smart && word ? word : "çizim",
          });
          return true;
        }
        case "pass_bomb": {
          if (room.round.bombHolderId !== botId) return false;
          const valid = (room.submissions._valid as string[]) ?? [];
          const used = new Set(
            (room.round.usedWords ?? []).map((w) => w.toLocaleLowerCase("tr")),
          );
          const unused = valid.filter(
            (w) => !used.has(w.toLocaleLowerCase("tr")),
          );
          // If no valid words left, bot fails and keeps the bomb
          if (!unused.length) return false;
          const word = pickRandom(unused) ?? unused[0]!;
          this.submit(roomId, botId, { word });
          return true;
        }
        case "duel": {
          if (
            !room.round.duel ||
            (room.round.duel.a !== botId && room.round.duel.b !== botId)
          ) {
            return false;
          }
          const correct = String(room.submissions._flagAnswer ?? "");
          this.submit(roomId, botId, {
            answer: smart && correct ? correct : "unknown",
          });
          return true;
        }
        case "the_heist": {
          if (!(room.submissions._finalists as string[])?.includes(botId)) {
            return false;
          }
          this.submit(roomId, botId, {
            stage: "bet",
            bet: smart ? 1500 : 500,
          });
          const correct = Number(room.submissions._correctIndex ?? 0);
          const options = room.round.heist?.options ?? [];
          this.submit(roomId, botId, {
            stage: "answer",
            optionIndex: smart
              ? correct
              : Math.floor(Math.random() * Math.max(options.length, 1)),
          });
          return true;
        }
        default:
          return false;
      }
    } catch {
      return false;
    }
  }

  clearTimers(room: RoomRuntime) {
    if (room.timer) clearTimeout(room.timer);
    if (room.bombTimer) clearTimeout(room.bombTimer);
    room.timer = undefined;
    room.bombTimer = undefined;
  }

  async startMatch(roomId: string, hostId: string) {
    const room = this.rooms.get(roomId);
    if (!room) throw new Error("Room not found");
    if (room.hostId !== hostId) throw new Error("Only host can start");
    if (room.players.length < 5) throw new Error("Need at least 5 players");

    const playlist = buildPlaylist(8);
    const cards = shuffle([...CHAOS_CARDS]);
    room.players.forEach((p, i) => {
      p.score = 0;
      p.card = cards[i % cards.length] as ChaosCard;
      p.cardUsed = false;
      p.frozenUntil = undefined;
      p.shielded = false;
    });

    const match = await this.prisma.match.create({
      data: {
        roomId,
        playlist,
        players: {
          create: room.players.map((p) => ({
            userId: p.id,
            score: 0,
            card: p.card,
          })),
        },
      },
    });

    room.matchId = match.id;
    room.playlist = playlist;
    room.roundIndex = -1;
    room.phase = "intro";
    room.submissions = {};
    room.privateByUser = {};
    await this.prisma.room.update({
      where: { id: roomId },
      data: { phase: "intro" },
    });

    return room;
  }

  beginRound(roomId: string): RoomRuntime | null {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    this.clearTimers(room);
    room.roundIndex += 1;
    room.submissions = {};
    room.privateByUser = {};

    if (room.roundIndex >= room.playlist.length) {
      room.phase = "podium";
      room.round = undefined;
      return room;
    }

    const gameType = room.playlist[room.roundIndex]!;
    const meta = GAME_META[gameType];
    room.phase = gameType === "the_heist" ? "heist" : "playing";

    const pub: RoundPublic = {
      index: room.roundIndex,
      gameType,
      title: meta.title,
      icon: meta.icon,
      endsAt: Date.now() + meta.seconds * 1000,
    };

    this.setupGame(room, gameType, pub);
    room.round = pub;

    void this.prisma.roundResult.create({
      data: {
        matchId: room.matchId!,
        roundIndex: room.roundIndex,
        gameType,
        payload: pub as object,
      },
    });

    return room;
  }

  private setupGame(room: RoomRuntime, type: GameType, pub: RoundPublic) {
    switch (type) {
      case "who_is": {
        pub.question = pick(whoIsQuestions);
        break;
      }
      case "brain_race": {
        const p = pick(brainPuzzles);
        pub.prompt = p.prompt;
        for (const pl of room.players) {
          room.privateByUser[pl.id] = { secretAnswer: p.answer };
        }
        pub.answersOrder = [];
        break;
      }
      case "general_chaos": {
        const t = pick(triviaBank);
        pub.question = t.question;
        pub.options = t.options;
        for (const pl of room.players) {
          room.privateByUser[pl.id] = { correctIndex: t.correctIndex };
        }
        room.submissions._explain = t.explain;
        room.submissions._correctIndex = t.correctIndex;
        break;
      }
      case "the_liar": {
        const prompt = pick(liarPrompts);
        pub.question = prompt.question;
        // No secret truth — majority answer wins. Optional decoy hint for flavor only.
        for (const pl of room.players) {
          room.privateByUser[pl.id] = { role: "answer" };
        }
        room.submissions._promptAnswer = prompt.answer;
        pub.liarAnswers = [];
        break;
      }
      case "bad_drawing": {
        const word = pick(drawWords);
        const drawer = pick(room.players);
        pub.drawerId = drawer.id;
        pub.drawConstraint = "normal";
        pub.strokes = [];
        pub.guesses = [];
        room.privateByUser[drawer.id] = { word, role: "drawer" };
        for (const pl of room.players) {
          if (pl.id !== drawer.id) {
            room.privateByUser[pl.id] = { role: "guesser" };
          }
        }
        room.submissions._word = word.toLowerCase();
        room.submissions._drawerId = drawer.id;
        break;
      }
      case "connection": {
        const c = pick(connections);
        pub.items = c.items;
        pub.question = c.question;
        for (const pl of room.players) {
          room.privateByUser[pl.id] = { secretAnswer: c.answer };
        }
        pub.answersOrder = [];
        break;
      }
      case "pass_bomb": {
        const cat = pick(bombCategories);
        pub.category = cat.name;
        pub.bombHolderId = pick(room.players).id;
        pub.bombEndsAt = Date.now() + 10_000;
        pub.usedWords = [];
        room.submissions._valid = cat.examples.map((e) =>
          e.toLocaleLowerCase("tr").trim(),
        );
        room.submissions._prefix = cat.prefix.toLocaleLowerCase("tr");
        break;
      }
      case "duel": {
        const ranked = [...room.players].sort((a, b) => b.score - a.score);
        const a = ranked[0]!;
        const b = ranked[1] ?? ranked[0]!;
        const flag = pick(duelFlags);
        pub.duel = { a: a.id, b: b.id, flagCode: flag.code };
        room.submissions._flagAnswer = flag.name;
        pub.answersOrder = [];
        break;
      }
      case "escape": {
        const puzzle = pick(escapePuzzles);
        pub.prompt = puzzle.grid;
        pub.escapeProgress = Object.fromEntries(
          room.players.map((p) => [p.id, 0]),
        );
        for (const pl of room.players) {
          room.privateByUser[pl.id] = { secretAnswer: puzzle.answer };
        }
        pub.answersOrder = [];
        break;
      }
      case "the_heist": {
        const ranked = [...room.players].sort((a, b) => b.score - a.score);
        const finalists = ranked.slice(0, 3).map((p) => p.id);
        const q = pick(heistQuestions.length ? heistQuestions : triviaBank);
        pub.heist = {
          finalists,
          question: q.question,
          options: q.options,
        };
        room.submissions._correctIndex = q.correctIndex;
        room.submissions._finalists = finalists;
        break;
      }
    }
  }

  isFrozen(player: Player) {
    return Boolean(player.frozenUntil && player.frozenUntil > Date.now());
  }

  addScore(room: RoomRuntime, userId: string, delta: number) {
    const p = room.players.find((x) => x.id === userId);
    if (!p) return;
    let d = delta;
    if (
      p.card === "DOUBLE" &&
      !p.cardUsed &&
      room.submissions[`double:${userId}`]
    ) {
      d *= 2;
      p.cardUsed = true;
    }
    p.score = Math.max(0, p.score + d);
  }

  submit(roomId: string, userId: string, action: Record<string, unknown>) {
    const room = this.rooms.get(roomId);
    if (!room || !room.round) throw new Error("No active round");
    const player = room.players.find((p) => p.id === userId);
    if (!player) throw new Error("Not in room");
    if (this.isFrozen(player)) throw new Error("You are frozen");

    const type = room.round.gameType;
    const key = `${type}:${userId}`;

    switch (type) {
      case "who_is": {
        if (typeof action.targetId !== "string") throw new Error("Need target");
        room.submissions[key] = action.targetId;
        room.round.votes = {
          ...(room.round.votes ?? {}),
          [userId]: action.targetId,
        };
        break;
      }
      case "brain_race":
      case "connection": {
        if (room.submissions[key]) throw new Error("Already answered");
        const answer = String(action.answer ?? "")
          .trim()
          .toLowerCase();
        const correct = String(
          room.privateByUser[userId]?.secretAnswer ?? "",
        ).toLowerCase();
        const ok = answer === correct || answer.includes(correct);
        room.submissions[key] = { answer, ok, at: Date.now() };
        if (ok) {
          room.round.answersOrder = [
            ...(room.round.answersOrder ?? []),
            userId,
          ];
          const place = room.round.answersOrder.length;
          const points = place === 1 ? 1000 : place === 2 ? 800 : place === 3 ? 600 : 300;
          this.addScore(room, userId, points);
        } else {
          this.addScore(room, userId, -200);
        }
        break;
      }
      case "general_chaos": {
        if (room.submissions[key]) throw new Error("Already answered");
        const idx = Number(action.optionIndex);
        const correct = Number(room.submissions._correctIndex);
        const ok = idx === correct;
        room.submissions[key] = { idx, ok };
        this.addScore(room, userId, ok ? 700 : -150);
        break;
      }
      case "the_liar": {
        if (action.stage === "answer" || action.text != null) {
          const text = String(action.text ?? "").trim().slice(0, 80);
          if (!text) throw new Error("Need answer");
          room.submissions[`liarans:${userId}`] = text;
          room.round.liarAnswers = [
            ...(room.round.liarAnswers ?? []).filter((x) => x.userId !== userId),
            { userId, text },
          ];
        }
        break;
      }
      case "bad_drawing": {
        if (action.stage === "stroke") {
          const stroke = action.stroke as Stroke;
          room.round.strokes = [...(room.round.strokes ?? []), stroke];
        } else if (action.stage === "constraint") {
          // host/system only via timer - ignore client
        } else if (action.stage === "guess") {
          const text = String(action.text ?? "").trim().toLowerCase();
          room.round.guesses = [
            ...(room.round.guesses ?? []),
            { userId, text },
          ];
          const word = String(room.submissions._word);
          if (text === word || text.includes(word)) {
            room.submissions[`guessed:${userId}`] = true;
            this.addScore(room, userId, 900);
            const drawerId = String(room.submissions._drawerId);
            this.addScore(room, drawerId, 500);
            room.submissions._solved = true;
          }
        }
        break;
      }
      case "pass_bomb": {
        const word = String(action.word ?? "")
          .trim()
          .toLocaleLowerCase("tr");
        if (room.round.bombHolderId !== userId) throw new Error("Not your bomb");
        if (word.length < 2) throw new Error("Invalid word");
        const used = new Set(
          (room.round.usedWords ?? []).map((w) => w.toLocaleLowerCase("tr")),
        );
        if (used.has(word)) throw new Error("Word used");
        const valid = ((room.submissions._valid as string[]) ?? []).map((v) =>
          v.toLocaleLowerCase("tr"),
        );
        const prefix = String(room.submissions._prefix ?? "");
        const inList = valid.some(
          (v) => v === word || v.replace(/\s+/g, "") === word.replace(/\s+/g, ""),
        );
        const prefixOk = !prefix || word.startsWith(prefix);
        // Only accept words from the category allowlist (no random gibberish)
        if (!inList || !prefixOk) throw new Error("Invalid word");
        used.add(word);
        room.round.usedWords = [...used];
        const alive = room.players.filter((p) => p.connected);
        const idx = alive.findIndex((p) => p.id === userId);
        const next = alive[(idx + 1) % alive.length]!;
        room.round.bombHolderId = next.id;
        room.round.bombEndsAt = Date.now() + 10_000;
        break;
      }
      case "duel": {
        if (!room.round.duel) throw new Error("No duel");
        if (userId !== room.round.duel.a && userId !== room.round.duel.b) {
          throw new Error("Spectating");
        }
        if (room.submissions[key]) throw new Error("Already answered");
        const answer = String(action.answer ?? "").trim().toLowerCase();
        const correct = String(room.submissions._flagAnswer);
        const ok = answer === correct;
        room.submissions[key] = { ok, at: Date.now() };
        room.round.answersOrder = [...(room.round.answersOrder ?? []), userId];
        if (ok && !room.submissions._duelResolved) {
          room.submissions._duelResolved = true;
          this.addScore(room, userId, 700);
          const other =
            userId === room.round.duel.a
              ? room.round.duel.b
              : room.round.duel.a;
          this.addScore(room, other, -300);
        }
        break;
      }
      case "escape": {
        if (room.submissions[key]) throw new Error("Already solved");
        const progress = Number(action.progress ?? 0);
        room.round.escapeProgress = {
          ...(room.round.escapeProgress ?? {}),
          [userId]: Math.min(100, progress),
        };
        const answer = String(action.answer ?? "")
          .trim()
          .toLowerCase();
        const correct = String(
          room.privateByUser[userId]?.secretAnswer ?? "",
        ).toLowerCase();
        if (answer && answer === correct) {
          room.submissions[key] = { at: Date.now() };
          room.round.answersOrder = [
            ...(room.round.answersOrder ?? []),
            userId,
          ];
          room.round.escapeProgress![userId] = 100;
          const place = room.round.answersOrder.length;
          this.addScore(room, userId, place === 1 ? 1000 : place === 2 ? 750 : 500);
        }
        break;
      }
      case "the_heist": {
        if (!(room.submissions._finalists as string[])?.includes(userId)) {
          throw new Error("Not a finalist");
        }
        if (action.stage === "bet") {
          const bet = Math.min(5000, Math.max(0, Number(action.bet ?? 0)));
          room.submissions[`bet:${userId}`] = bet;
        } else if (action.stage === "answer") {
          room.submissions[`heist:${userId}`] = Number(action.optionIndex);
        }
        break;
      }
    }

    return room;
  }

  resolveRound(roomId: string) {
    const room = this.rooms.get(roomId);
    if (!room || !room.round) return null;
    const type = room.round.gameType;

    if (type === "who_is") {
      const votes = Object.values(room.round.votes ?? {}) as string[];
      const tally = new Map<string, number>();
      for (const v of votes) tally.set(v, (tally.get(v) ?? 0) + 1);
      let bestN = -1;
      for (const n of tally.values()) {
        if (n > bestN) bestN = n;
      }
      const topIds = [...tally.entries()]
        .filter(([, n]) => n === bestN && bestN > 0)
        .map(([id]) => id);
      const tied = topIds.length > 1;
      const nameOf = (id: string) =>
        room.players.find((p) => p.id === id)?.name ?? id;

      if (!tied) {
        const best = topIds[0] ?? "";
        for (const [uid, target] of Object.entries(room.round.votes ?? {})) {
          if (target === best) this.addScore(room, uid, 600);
        }
      }

      room.round.reveal = {
        kind: "who_is",
        tied,
        majorityId: tied ? null : (topIds[0] ?? null),
        majorityName: tied ? null : topIds[0] ? nameOf(topIds[0]) : null,
        topNames: topIds.map(nameOf),
        tally: Object.fromEntries(
          [...tally.entries()].map(([id, n]) => [nameOf(id), n]),
        ),
      };
    }

    if (type === "the_liar") {
      const answers = room.round.liarAnswers ?? [];
      const tally = new Map<string, { count: number; display: string }>();
      for (const a of answers) {
        const key = a.text.trim().toLocaleLowerCase("tr");
        if (!key) continue;
        const cur = tally.get(key);
        if (cur) cur.count += 1;
        else tally.set(key, { count: 1, display: a.text.trim() });
      }
      let bestN = -1;
      for (const v of tally.values()) {
        if (v.count > bestN) bestN = v.count;
      }
      const topKeys = [...tally.entries()]
        .filter(([, v]) => v.count === bestN && bestN > 0)
        .map(([key]) => key);
      const tied = topKeys.length > 1;
      const winningKeys = new Set(topKeys);
      const winners: { id: string; name: string; answer: string }[] = [];
      if (!tied) {
        for (const a of answers) {
          const key = a.text.trim().toLocaleLowerCase("tr");
          if (winningKeys.has(key)) {
            winners.push({
              id: a.userId,
              name: room.players.find((p) => p.id === a.userId)?.name ?? a.userId,
              answer: a.text,
            });
            this.addScore(room, a.userId, 800);
          }
        }
      }
      room.round.reveal = {
        kind: "majority_answer",
        tied,
        winningAnswer: tied
          ? null
          : topKeys[0]
            ? tally.get(topKeys[0])!.display
            : null,
        topAnswers: topKeys.map((k) => tally.get(k)!.display),
        winners,
        tally: Object.fromEntries(
          [...tally.values()].map((v) => [v.display, v.count]),
        ),
      };
    }

    if (type === "general_chaos") {
      const idx = Number(room.submissions._correctIndex);
      const opt = room.round.options?.[idx];
      room.round.reveal = {
        kind: "trivia",
        correctIndex: idx,
        correctOption: opt
          ? { en: opt.en, tr: opt.tr }
          : null,
        explain: room.submissions._explain,
      };
    }

    if (type === "pass_bomb") {
      const holder = room.round.bombHolderId;
      if (holder) this.addScore(room, holder, -500);
      room.round.reveal = {
        kind: "bomb",
        explodedId: holder,
        explodedName:
          room.players.find((p) => p.id === holder)?.name ?? holder ?? null,
      };
    }

    if (type === "the_heist") {
      const correct = Number(room.submissions._correctIndex);
      const opt = room.round.heist?.options?.[correct];
      for (const fid of (room.submissions._finalists as string[]) ?? []) {
        const bet = Number(room.submissions[`bet:${fid}`] ?? 0);
        const ans = Number(room.submissions[`heist:${fid}`]);
        if (ans === correct) this.addScore(room, fid, bet);
        else this.addScore(room, fid, -bet);
      }
      room.round.reveal = {
        kind: "heist",
        correctIndex: correct,
        correctOption: opt ? { en: opt.en, tr: opt.tr } : null,
      };
    }

    if (type === "bad_drawing" && !room.submissions._solved) {
      room.round.reveal = {
        kind: "drawing",
        word: room.submissions._word,
      };
    } else if (type === "bad_drawing" && room.submissions._solved) {
      room.round.reveal = {
        kind: "drawing",
        word: room.submissions._word,
        solved: true,
      };
    }

    // Default reveal for speed rounds
    if (
      (type === "brain_race" ||
        type === "connection" ||
        type === "escape" ||
        type === "duel") &&
      !room.round.reveal
    ) {
      const order = room.round.answersOrder ?? [];
      room.round.reveal = {
        kind: "speed",
        winners: order.slice(0, 3).map((id) => ({
          id,
          name: room.players.find((p) => p.id === id)?.name ?? id,
        })),
      };
    }

    room.phase = "reveal";
    this.persistScores(room);
    return room;
  }

  bombExplode(roomId: string) {
    const room = this.rooms.get(roomId);
    if (!room?.round || room.round.gameType !== "pass_bomb") return null;
    const holder = room.round.bombHolderId;
    if (holder) {
      const p = room.players.find((x) => x.id === holder);
      if (p?.shielded) {
        p.shielded = false;
        p.cardUsed = true;
      } else {
        this.addScore(room, holder, -500);
      }
    }
    // auto pass
    const alive = room.players.filter((p) => p.connected);
    const idx = alive.findIndex((p) => p.id === holder);
    const next = alive[(idx + 1) % Math.max(alive.length, 1)];
    if (next) {
      room.round.bombHolderId = next.id;
      room.round.bombEndsAt = Date.now() + 10_000;
    }
    return room;
  }

  advanceDrawConstraint(roomId: string) {
    const room = this.rooms.get(roomId);
    if (!room?.round || room.round.gameType !== "bad_drawing") return null;
    const c = room.round.drawConstraint;
    if (c === "normal") room.round.drawConstraint = "left_only";
    else if (c === "left_only") room.round.drawConstraint = "flipped";
    return room;
  }

  useCard(roomId: string, userId: string, payload: Record<string, unknown>) {
    const room = this.rooms.get(roomId);
    if (!room) throw new Error("Room not found");
    const me = room.players.find((p) => p.id === userId);
    if (!me?.card || me.cardUsed) throw new Error("No card");
    const card = me.card;
    const targetId = String(payload.targetId ?? "");

    switch (card) {
      case "FREEZE": {
        const t = room.players.find((p) => p.id === targetId);
        if (!t) throw new Error("Need target");
        if (t.shielded) {
          t.shielded = false;
          break;
        }
        t.frozenUntil = Date.now() + 5000;
        break;
      }
      case "SWAP": {
        const t = room.players.find((p) => p.id === targetId);
        if (!t) throw new Error("Need target");
        const a = Math.floor(me.score * 0.2);
        const b = Math.floor(t.score * 0.2);
        me.score = me.score - a + b;
        t.score = t.score - b + a;
        break;
      }
      case "PEEK": {
        const secret = room.privateByUser[targetId]?.secretAnswer;
        room.privateByUser[userId] = {
          ...(room.privateByUser[userId] ?? {}),
          peekTargetAnswer: String(secret ?? ""),
        };
        break;
      }
      case "SHIELD": {
        me.shielded = true;
        break;
      }
      case "DOUBLE": {
        room.submissions[`double:${userId}`] = true;
        // consumed on next score gain
        return room;
      }
      case "BOMB": {
        const t = room.players.find((p) => p.id === targetId);
        if (!t) throw new Error("Need target");
        room.submissions[`cardbomb:${targetId}`] = true;
        break;
      }
      case "CHAOS": {
        // skip / no-op mild chaos: shuffle nothing critical, grant +200
        this.addScore(room, userId, 200);
        break;
      }
    }
    me.cardUsed = true;
    return room;
  }

  async persistScores(room: RoomRuntime) {
    if (!room.matchId) return;
    for (const p of room.players) {
      await this.prisma.matchPlayer.updateMany({
        where: { matchId: room.matchId, userId: p.id },
        data: { score: p.score, cardUsed: p.cardUsed },
      });
    }
  }

  podium(roomId: string) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    room.phase = "podium";
    const ranked = [...room.players].sort((a, b) => b.score - a.score);
    room.round = undefined;
    void this.prisma.match.update({
      where: { id: room.matchId! },
      data: { status: "ended", endedAt: new Date() },
    });
    void this.prisma.room.update({
      where: { id: roomId },
      data: { phase: "lobby" },
    });
    return { room, ranked };
  }
}
