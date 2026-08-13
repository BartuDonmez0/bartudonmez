export type WhoisOnlineUser = {
  id: string;
  name: string;
  email: string;
  image?: string;
};

export type WhoisRoomSettings = {
  traitorCount: 1 | 2;
  discussionSeconds: number;
  maxPlayers: number;
  rounds: number;
};

export type WhoisPlayer = WhoisOnlineUser & {
  connected: boolean;
  role?: "innocent" | "traitor";
  eliminated?: boolean;
};

export type WhoisPublicRoom = {
  id: string;
  name: string;
  hostId: string;
  settings: WhoisRoomSettings;
  players: WhoisPlayer[];
  phase: "lobby" | "discuss" | "vote" | "reveal" | "ended";
  round: number;
  votes: Record<string, string>;
  chat: { id: string; userId: string; name: string; text: string; at: number }[];
  phaseEndsAt?: number;
  lastEliminatedId?: string;
  winner?: "innocent" | "traitor";
  hasPassword: boolean;
  playerCount: number;
};

export type WhoisSnapshot = {
  room: WhoisPublicRoom;
  me: {
    role?: "innocent" | "traitor";
    secret?: {
      question: { en: string; tr: string };
      answer: { en: string; tr: string };
    };
  };
};
