export type LocaleText = { en: string; tr: string };

export type GameType =
  | "who_is"
  | "brain_race"
  | "general_chaos"
  | "the_liar"
  | "bad_drawing"
  | "connection"
  | "pass_bomb"
  | "duel"
  | "escape"
  | "the_heist";

export const MINI_GAMES: Exclude<GameType, "the_heist">[] = [
  "who_is",
  "brain_race",
  "general_chaos",
  "the_liar",
  "bad_drawing",
  "connection",
  "pass_bomb",
  "duel",
  "escape",
];

export const CHAOS_CARDS = [
  "FREEZE",
  "SWAP",
  "PEEK",
  "SHIELD",
  "DOUBLE",
  "BOMB",
  "CHAOS",
] as const;
export type ChaosCard = (typeof CHAOS_CARDS)[number];

export const whoIsQuestions: LocaleText[] = [
  { en: "Who dies first in a zombie apocalypse?", tr: "Zombi kıyametinde ilk kim ölür?" },
  { en: "Who secretly Googles their own name?", tr: "Kim gizlice Google'da kendi adını aratır?" },
  { en: "Who would sell the friend group for 1M TL?", tr: "Kim 1 milyon TL için arkadaş grubunu satar?" },
  { en: "Who would accidentally join a cult?", tr: "Kim yanlışlıkla bir tarikata katılmaya en yatkın?" },
  { en: "Who gets caught first running from police?", tr: "Kim polisten kaçarken ilk yakalanır?" },
  { en: "Who becomes the villain in the movie?", tr: "Filmde kim kötü adam olur?" },
  { en: "Who survives longest on a deserted island?", tr: "Issız adada kim en uzun dayanır?" },
  { en: "Who is most likely to become famous?", tr: "Kim ünlü olmaya en yakın?" },
];

export const brainPuzzles: { prompt: string; answer: string }[] = [
  { prompt: "2→6  3→12  4→20  5→?", answer: "30" },
  { prompt: "1, 1, 2, 3, 5, 8, ?", answer: "13" },
  { prompt: "If ALL=24 and BALL=28 then CALL=?", answer: "27" },
  { prompt: "3²+4²+5² = ?", answer: "50" },
  { prompt: "Next: 2, 6, 12, 20, 30, ?", answer: "42" },
  { prompt: "Half of 2+2 = ?", answer: "2" },
];

export const triviaBank: {
  question: LocaleText;
  options: LocaleText[];
  correctIndex: number;
  explain: LocaleText;
}[] = [
  {
    question: {
      en: "If all humans stood side by side, about how much area?",
      tr: "Tüm insanlar yan yana dursa yaklaşık ne kadar alan?",
    },
    options: [
      { en: "Istanbul-sized", tr: "İstanbul kadar" },
      { en: "Kocaeli-sized", tr: "Kocaeli kadar" },
      { en: "NYC-sized", tr: "New York kadar" },
      { en: "Turkey-sized", tr: "Türkiye kadar" },
    ],
    correctIndex: 0,
    explain: {
      en: "Rough packing estimates land near a large metro footprint.",
      tr: "Kabaca bir büyük metropol ayak izi kadar.",
    },
  },
  {
    question: { en: "Which was invented first?", tr: "Hangisi daha önce icat edildi?" },
    options: [
      { en: "Lighter 🔥", tr: "Çakmak 🔥" },
      { en: "Match 🪵", tr: "Kibrit 🪵" },
    ],
    correctIndex: 0,
    explain: {
      en: "Early lighters predate modern friction matches.",
      tr: "Erken çakmaklar modern kibritten önce.",
    },
  },
  {
    question: {
      en: "Which country has the most time zones?",
      tr: "En fazla saat dilimine sahip ülke?",
    },
    options: [
      { en: "Russia", tr: "Rusya" },
      { en: "USA", tr: "ABD" },
      { en: "France", tr: "Fransa" },
      { en: "China", tr: "Çin" },
    ],
    correctIndex: 2,
    explain: {
      en: "France's overseas territories push it to the top.",
      tr: "Fransa'nın denizaşırı toprakları onu zirveye taşır.",
    },
  },
];

export const liarPrompts: { question: LocaleText; answer: LocaleText }[] = [
  {
    question: { en: "What is Bartu's favorite food? (group lore)", tr: "Bartu'nun en sevdiği yemek? (grup lore)" },
    answer: { en: "Mantı", tr: "Mantı" },
  },
  {
    question: { en: "Secret team code color?", tr: "Gizli takım renk kodu?" },
    answer: { en: "Teal", tr: "Turkuaz" },
  },
  {
    question: { en: "Default meeting snack?", tr: "Varsayılan toplantı atıştırması?" },
    answer: { en: "Simit", tr: "Simit" },
  },
];

export const drawWords = [
  "Titanic",
  "Rocket",
  "Pizza",
  "Dragon",
  "Subway",
  "Laptop",
  "Football",
  "Octopus",
];

export const connections: {
  items: string[];
  question: LocaleText;
  answer: string;
}[] = [
  {
    items: ["🍎 Apple", "🪟 Microsoft", "🚗 Tesla", "📦 Amazon"],
    question: {
      en: "Whose founder was born in South Africa?",
      tr: "Hangisinin kurucusu Güney Afrika'da doğdu?",
    },
    answer: "tesla",
  },
  {
    items: ["Ronaldo", "Google", "Titanic", "Minecraft"],
    question: {
      en: "Which is primarily a video game?",
      tr: "Hangisi öncelikle bir video oyunu?",
    },
    answer: "minecraft",
  },
];

export const bombCategories: {
  name: LocaleText;
  prefix: string;
  examples: string[];
}[] = [
  {
    name: { en: "Countries starting with S", tr: "S ile başlayan ülkeler" },
    prefix: "s",
    examples: [
      "spain",
      "ispanya",
      "sweden",
      "isveç",
      "isvec",
      "switzerland",
      "isviçre",
      "isvicre",
      "serbia",
      "sırbistan",
      "sirbistan",
      "sudan",
      "singapore",
      "singapur",
      "slovakia",
      "slovakya",
      "slovenia",
      "slovenya",
      "somalia",
      "somali",
      "south africa",
      "güney afrika",
      "guney afrika",
      "south korea",
      "güney kore",
      "syria",
      "suriye",
      "senegal",
      "sri lanka",
    ],
  },
  {
    name: { en: "Programming languages", tr: "Programlama dilleri" },
    prefix: "",
    examples: [
      "python",
      "java",
      "javascript",
      "typescript",
      "rust",
      "go",
      "golang",
      "c",
      "cpp",
      "c++",
      "csharp",
      "c#",
      "ruby",
      "php",
      "kotlin",
      "swift",
      "scala",
      "dart",
      "r",
      "lua",
      "perl",
      "haskell",
      "elixir",
    ],
  },
  {
    name: { en: "Turkish cities", tr: "Türkiye şehirleri" },
    prefix: "",
    examples: [
      "istanbul",
      "ankara",
      "izmir",
      "bursa",
      "antalya",
      "sakarya",
      "adana",
      "gaziantep",
      "konya",
      "kayseri",
      "mersin",
      "eskisehir",
      "eskişehir",
      "diyarbakir",
      "diyarbakır",
      "samsun",
      "trabzon",
      "malatya",
      "erzurum",
      "van",
      "denizli",
      "mugla",
      "muğla",
    ],
  },
  {
    name: { en: "Marvel characters", tr: "Marvel karakterleri" },
    prefix: "",
    examples: [
      "ironman",
      "iron man",
      "thor",
      "hulk",
      "spiderman",
      "spider-man",
      "loki",
      "captain america",
      "black widow",
      "thanos",
      "doctor strange",
      "wolverine",
      "deadpool",
      "vision",
      "wanda",
      "scarlet witch",
    ],
  },
];

export const duelFlags: { code: string; name: string }[] = [
  { code: "mn", name: "mongolia" },
  { code: "tr", name: "turkey" },
  { code: "jp", name: "japan" },
  { code: "br", name: "brazil" },
  { code: "de", name: "germany" },
  { code: "fr", name: "france" },
  { code: "it", name: "italy" },
  { code: "ca", name: "canada" },
];

export const escapePuzzles: { grid: string; answer: string }[] = [
  { grid: "8 1 6 / 3 5 7 / 4 9 ?", answer: "2" },
  { grid: "2 7 6 / 9 5 1 / 4 3 ?", answer: "8" },
  { grid: "16  ?  4\n ?  9  ?\n36  ?  1   (powers)", answer: "25" },
];

export const heistQuestions = triviaBank.filter((t) => t.options.length >= 3);

export function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

export function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

export function buildPlaylist(count = 8): GameType[] {
  const pool = shuffle(MINI_GAMES).slice(0, Math.min(count, MINI_GAMES.length));
  return [...pool, "the_heist"];
}

export const GAME_META: Record<
  GameType,
  { title: LocaleText; icon: string; seconds: number }
> = {
  who_is: { title: { en: "WHO IS?", tr: "KİM?" }, icon: "🧟", seconds: 20 },
  brain_race: { title: { en: "BRAIN RACE", tr: "BEYİN YARIŞI" }, icon: "🧠", seconds: 18 },
  general_chaos: { title: { en: "GENERAL CHAOS", tr: "GENEL KAOS" }, icon: "🌍", seconds: 15 },
  the_liar: { title: { en: "THE LIAR", tr: "YALANCI" }, icon: "🕵️", seconds: 25 },
  bad_drawing: { title: { en: "BAD DRAWING", tr: "KÖTÜ ÇİZİM" }, icon: "🎨", seconds: 25 },
  connection: { title: { en: "CONNECTION", tr: "BAĞLANTI" }, icon: "🔎", seconds: 15 },
  pass_bomb: { title: { en: "PASS THE BOMB", tr: "BOMBAYI GEÇİR" }, icon: "💣", seconds: 40 },
  duel: { title: { en: "DUEL", tr: "DÜELLO" }, icon: "⚔️", seconds: 20 },
  escape: { title: { en: "ESCAPE", tr: "KAÇIŞ" }, icon: "🧩", seconds: 20 },
  the_heist: { title: { en: "THE HEIST", tr: "SOYGUN" }, icon: "👑", seconds: 25 },
};
