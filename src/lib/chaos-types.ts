export type ChaosPlayer = {
  id: string;
  name: string;
  email: string;
  image?: string;
  connected: boolean;
  score: number;
  cardUsed: boolean;
  hasCard: boolean;
  isBot?: boolean;
};

export type LocaleText = { en: string; tr: string };

export type ChaosRound = {
  index: number;
  gameType: string;
  title: LocaleText;
  icon: string;
  endsAt?: number;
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
  strokes?: { userId: string; points: { x: number; y: number }[]; color: string }[];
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

export type ChaosRoom = {
  id: string;
  name: string;
  hostId: string;
  maxPlayers: number;
  phase: string;
  playerCount: number;
  players: ChaosPlayer[];
  playlist: string[];
  roundIndex: number;
  round?: ChaosRound;
  matchId?: string;
};

export type ChaosSnapshot = {
  room: ChaosRoom;
  private: {
    role?: string;
    secretAnswer?: LocaleText | string;
    word?: string;
    correctIndex?: number;
    peekTargetAnswer?: string;
  };
  myCard: string | null;
  scores: Record<string, number>;
};
