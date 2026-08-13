import { randomUUID } from "crypto";
import type { OnlineUser } from "./types";

const BOT_NAMES = [
  "Bot Ada",
  "Bot Can",
  "Bot Elif",
  "Bot Mert",
  "Bot Zeynep",
  "Bot Emre",
  "Bot Deniz",
  "Bot Selin",
  "Bot Kaan",
  "Bot Ece",
  "Bot Chaos",
  "Bot Pixel",
];

export function isBotId(id: string) {
  return id.startsWith("bot_");
}

export function makeBotUser(existingNames: Set<string>): OnlineUser {
  const available = BOT_NAMES.filter((n) => !existingNames.has(n));
  const name =
    available[0] ??
    `Bot ${Math.floor(Math.random() * 900) + 100}`;
  const id = `bot_${randomUUID().replace(/-/g, "").slice(0, 16)}`;
  return {
    id,
    name,
    email: `${id}@bot.local`,
  };
}

export function pickRandom<T>(arr: T[]): T | undefined {
  if (!arr.length) return undefined;
  return arr[Math.floor(Math.random() * arr.length)];
}
