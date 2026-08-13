export type ProjectLink = {
  label: { en: string; tr: string };
  href: string;
};

export type Project = {
  id: string;
  title: string;
  featured: boolean;
  priority: number;
  status: "live" | "wip";
  summary: { en: string; tr: string };
  highlights: { en: string[]; tr: string[] };
  technologies: string[];
  tags: string[];
  links?: ProjectLink[];
};

export const projects: Project[] = [
  {
    id: "myagent",
    title: "MyAgent",
    featured: true,
    priority: 1,
    status: "wip",
    summary: {
      en: "Personal AI agent project — currently under construction.",
      tr: "Kişisel AI agent projesi — şu an yapım aşamasında.",
    },
    highlights: {
      en: [],
      tr: [],
    },
    technologies: [],
    tags: ["AI", "Agent"],
  },
  {
    id: "hawai",
    title: "HawAI",
    featured: true,
    priority: 2,
    status: "live",
    summary: {
      en: "AI-powered health assistant that placed 3rd at the Huawei & BTK Coding Marathon 2025. Built on Huawei Cloud as a reliable digital health advisor available 24/7.",
      tr: "Huawei & BTK Kodlama Maratonu 2025'te 3. olan yapay zekâ destekli sağlık asistanı. Huawei Cloud üzerinde, 7/24 erişilebilir güvenilir bir dijital sağlık danışmanı olarak geliştirildi.",
    },
    highlights: {
      en: [
        "Instant Q&A for health, addiction, and maternal–child health topics with AI-supported answers.",
        "First aid module for critical guidance in emergencies.",
        "Knowledge base integration with Ministry of Health and Yeşilay content.",
        "User-friendly chat web interface with dark/light theme support.",
        "Architecture on Huawei Cloud: request flows through ELB → Kubernetes-based API layer → DDS for dynamic data → ModelArts + Dify for customized LLM analysis.",
      ],
      tr: [
        "Sağlık, bağımlılık ve anne–çocuk sağlığı konularında AI destekli anlık soru–cevap.",
        "Acil durumlarda kritik yönlendirmeler için ilk yardım modülü.",
        "Sağlık Bakanlığı ve Yeşilay verileriyle desteklenen bilgi tabanı entegrasyonu.",
        "Karanlık/aydınlık tema destekli kullanıcı dostu sohbet web arayüzü.",
        "Huawei Cloud mimarisi: istek ELB → Kubernetes API katmanı → DDS dinamik veri → ModelArts + Dify ile özelleştirilmiş LLM analizi.",
      ],
    },
    technologies: [
      "Huawei Cloud",
      "VPC",
      "ECS",
      "CCE",
      "Kubernetes",
      "ELB",
      "DDS",
      "MongoDB",
      "OBS",
      "ModelArts",
      "Dify",
      "FastAPI",
      "Vue 3",
      "Docker",
      "RAG",
    ],
    tags: ["AI", "Cloud", "HealthTech"],
    links: [
      {
        label: { en: "Medium write-up", tr: "Medium yazısı" },
        href: "https://medium.com/@bartudonmezz0/huawei-btk-kodlama-maratonu-2025te-3-lük-9e36e8f78cd3",
      },
      {
        label: { en: "LinkedIn post", tr: "LinkedIn paylaşımı" },
        href: "https://www.linkedin.com/feed/update/urn:li:activity:7378500763582558208/",
      },
    ],
  },
];
