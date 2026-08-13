import type { ChaosCard, GameType, LocaleText } from "./content";

export type OnlineUser = {
  id: string;
  name: string;
  email: string;
  image?: string;
};

export type Player = OnlineUser & {
  connected: boolean;
  score: number;
  card?: ChaosCard;
  cardUsed: boolean;
  frozenUntil?: number;
  shielded?: boolean;
  isBot?: boolean;
};

export type Phase =
  | "lobby"
  | "intro"
  | "playing"
  | "reveal"
  | "heist"
  | "podium"
  | "ended";

export type Stroke = {
  userId: string;
  points: { x: number; y: number }[];
  color: string;
};

export type RoundPublic = {
  index: number;
  gameType: GameType;
  title: LocaleText;
  icon: string;
  endsAt?: number;
  // game-specific public fields
  question?: LocaleText;
  prompt?: string;
  options?: LocaleText[];
  items?: string[];
  category?: LocaleText;
  bombHolderId?: string;
  bombEndsAt?: number;
  usedWords?: string[];
  drawerId?: string;
  drawConstraint?: "normal" | "left_only" | "flipped";
  strokes?: Stroke[];
  guesses?: { userId: string; text: string }[];
  duel?: { a: string; b: string; flagCode?: string };
  escapeProgress?: Record<string, number>;
  answersOrder?: string[];
  votes?: Record<string, string>;
  liarAnswers?: { userId: string; text: string }[];
  heist?: {
    finalists: string[];
    question?: LocaleText;
    options?: LocaleText[];
  };
  reveal?: Record<string, unknown>;
};

export type RoundPrivate = {
  role?: string;
  secretAnswer?: LocaleText | string;
  word?: string;
  correctIndex?: number;
  peekTargetAnswer?: string;
};

export type MatchState = {
  id: string;
  roomId: string;
  playlist: GameType[];
  roundIndex: number;
  phase: Phase;
  round?: RoundPublic;
  scores: Record<string, number>;
  winners?: string[];
};

export type RoomRuntime = {
  id: string;
  name: string;
  password: string;
  hostId: string;
  maxPlayers: number;
  players: Player[];
  phase: Phase;
  matchId?: string;
  playlist: GameType[];
  roundIndex: number;
  round?: RoundPublic;
  privateByUser: Record<string, RoundPrivate>;
  submissions: Record<string, unknown>;
  timer?: NodeJS.Timeout;
  bombTimer?: NodeJS.Timeout;
  createdAt: number;
};
