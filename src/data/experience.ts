export type ExperienceItem = {
  id: string;
  org: string;
  role: { en: string; tr: string };
  period: { en: string; tr: string };
  bullets: { en: string[]; tr: string[] };
  priority: number;
};

export const experience: ExperienceItem[] = [
  {
    id: "aws-cloud-captain",
    org: "AWS Student Builder Group at Sakarya University",
    role: {
      en: "AWS Cloud Captain & Founder",
      tr: "AWS Cloud Captain & Kurucu",
    },
    period: {
      en: "January 2026 – Present",
      tr: "Ocak 2026 – Günümüz",
    },
    bullets: {
      en: [
        "Co-founding the AWS Student Builder Group community at Sakarya University.",
        "Working on cloud technologies, AWS, community building, events, and technical content.",
        "Focus areas: EC2, S3, IAM, Networking, Cloud Architecture, Deployment, Cloud Security, Containerized workloads.",
      ],
      tr: [
        "Sakarya Üniversitesi'nde AWS Student Builder Group topluluğunun kurucu tarafında yer alıyorum.",
        "Bulut teknolojileri, AWS, öğrenci topluluğu, etkinlikler ve teknik içerikler üzerine çalışıyorum.",
        "Odak: EC2, S3, IAM, ağ, bulut mimarisi, yayınlama, bulut güvenliği, konteyner iş yükleri.",
      ],
    },
    priority: 1,
  },
  {
    id: "hsd-lead",
    org: "HSD Sakarya University",
    role: {
      en: "Project Development Team Lead",
      tr: "Proje Geliştirme Ekip Lideri",
    },
    period: {
      en: "March 2026 – Present",
      tr: "Mart 2026 – Günümüz",
    },
    bullets: {
      en: [
        "Contributing to the technical work and project development processes of the Project Development team.",
      ],
      tr: [
        "Proje geliştirme ekibinin teknik çalışmalarında ve süreçlerinde görev alıyorum.",
      ],
    },
    priority: 2,
  },
  {
    id: "inosens",
    org: "İNOSENS",
    role: {
      en: "AI Engineer Intern",
      tr: "Yapay Zekâ Mühendisi Stajyeri",
    },
    period: {
      en: "January 2026 – July 2026",
      tr: "Ocak 2026 – Temmuz 2026",
    },
    bullets: {
      en: [
        "Worked on AI and Machine Learning based projects.",
        "Areas: LLM applications, Computer Vision, AI integrations, Model serving, Backend integrations, Data processing.",
      ],
      tr: [
        "Yapay zekâ ve makine öğrenmesi projelerinde görev aldım.",
        "Alanlar: LLM uygulamaları, bilgisayarlı görü, yapay zekâ entegrasyonları, model servisi, arka uç entegrasyonları, veri işleme.",
      ],
    },
    priority: 3,
  },
  {
    id: "hsd-member",
    org: "HSD Sakarya University",
    role: {
      en: "Project Development Team Member",
      tr: "Proje Geliştirme Ekip Üyesi",
    },
    period: {
      en: "July 2025 – March 2026",
      tr: "Temmuz 2025 – Mart 2026",
    },
    bullets: {
      en: [
        "Participated in cloud, software development, and project development work.",
      ],
      tr: [
        "Bulut, yazılım geliştirme ve proje geliştirme çalışmalarında yer aldım.",
      ],
    },
    priority: 4,
  },
];
