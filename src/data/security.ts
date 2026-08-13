export type SecurityCategory = {
  id: string;
  title: { en: string; tr: string };
  description: { en: string; tr: string };
};

export type SecurityWriteup = {
  slug: string;
  title: { en: string; tr: string };
  category: string;
  status: "published" | "draft" | "planned";
  summary: { en: string; tr: string };
};

export const securityCategories: SecurityCategory[] = [
  {
    id: "linux",
    title: { en: "Linux", tr: "Linux" },
    description: {
      en: "Hardening, enumeration, and privilege escalation labs.",
      tr: "Sertleştirme, keşif ve yetki yükseltme laboratuvarları.",
    },
  },
  {
    id: "network",
    title: { en: "Network Security", tr: "Ağ Güvenliği" },
    description: {
      en: "Traffic analysis, firewall experiments, and network attack surfaces.",
      tr: "Trafik analizi, güvenlik duvarı deneyleri ve ağ saldırı yüzeyi çalışmaları.",
    },
  },
  {
    id: "web",
    title: { en: "Web Security", tr: "Web Güvenliği" },
    description: {
      en: "OWASP Top 10, API security, and application hardening.",
      tr: "OWASP Top 10, API güvenliği ve uygulama sertleştirme.",
    },
  },
  {
    id: "containers",
    title: { en: "Containers", tr: "Konteynerler" },
    description: {
      en: "Container security and Docker network analysis.",
      tr: "Konteyner güvenliği ve Docker ağ analizi.",
    },
  },
  {
    id: "cloud",
    title: { en: "Cloud Security", tr: "Bulut Güvenliği" },
    description: {
      en: "IAM, cloud architecture, and secure deployment practices.",
      tr: "IAM, bulut mimarisi ve güvenli yayın pratikleri.",
    },
  },
  {
    id: "ctf",
    title: { en: "CTF / Labs", tr: "CTF / Lab" },
    description: {
      en: "Hands-on lab writeups and challenge notes.",
      tr: "Uygulamalı lab yazıları ve challenge notları.",
    },
  },
  {
    id: "cve",
    title: { en: "CVE Research", tr: "CVE Araştırması" },
    description: {
      en: "Vulnerability analysis and research notes.",
      tr: "Zafiyet analizi ve araştırma notları.",
    },
  },
];

export const securityWriteups: SecurityWriteup[] = [];
