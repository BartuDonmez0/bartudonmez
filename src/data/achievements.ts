export type Achievement = {
  id: string;
  title: { en: string; tr: string };
  detail: { en: string; tr: string };
};

export const achievements: Achievement[] = [
  {
    id: "hawai-huawei",
    title: {
      en: "Huawei & BTK Coding Marathon 2025 — 3rd place",
      tr: "Huawei & BTK Kodlama Maratonu 2025 — 3.'lük",
    },
    detail: {
      en: "Achieved with the HawAI AI-powered health assistant project on Huawei Cloud.",
      tr: "Huawei Cloud üzerinde geliştirilen HawAI yapay zekâ destekli sağlık asistanı projesi ile elde edildi.",
    },
  },
];
