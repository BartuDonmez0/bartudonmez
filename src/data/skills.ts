export type SkillGroup = {
  id: string;
  title: { en: string; tr: string };
  items: string[];
};

export const skills: SkillGroup[] = [
  {
    id: "languages",
    title: { en: "Programming Languages", tr: "Programlama Dilleri" },
    items: ["Python", "Java", "JavaScript", "TypeScript", "C#", "SQL"],
  },
  {
    id: "backend",
    title: { en: "Backend", tr: "Arka uç" },
    items: [
      "FastAPI",
      "Spring Boot",
      "NestJS",
      "Node.js",
      "REST APIs",
      "JWT Authentication",
      "WebSocket",
    ],
  },
  {
    id: "frontend",
    title: { en: "Frontend", tr: "Ön yüz" },
    items: ["React", "Next.js", "Vue.js", "HTML", "CSS"],
  },
  {
    id: "cloud",
    title: { en: "Cloud", tr: "Bulut" },
    items: ["AWS", "Huawei Cloud", "EC2", "S3", "IAM", "Cloud Deployment"],
  },
  {
    id: "devops",
    title: { en: "DevOps", tr: "DevOps" },
    items: [
      "Docker",
      "Docker Compose",
      "Kubernetes",
      "GitHub Actions",
      "CI/CD",
      "Linux",
      "Ubuntu Server",
      "Bash",
      "Vagrant",
      "VirtualBox",
    ],
  },
  {
    id: "networking",
    title: { en: "Networking", tr: "Ağ" },
    items: [
      "TCP/IP",
      "DNS",
      "DHCP",
      "HTTP/HTTPS",
      "VPN",
      "Tailscale",
      "Linux Networking",
    ],
  },
  {
    id: "security",
    title: { en: "Cybersecurity", tr: "Siber güvenlik" },
    items: [
      "Linux Hardening",
      "Enumeration",
      "Privilege Escalation",
      "DevSecOps",
      "OWASP Top 10",
      "API Security",
      "RBAC",
      "Network Security",
    ],
  },
  {
    id: "ai",
    title: { en: "Artificial Intelligence", tr: "Yapay Zeka" },
    items: [
      "OpenAI API",
      "Prompt Engineering",
      "LLM Applications",
      "Dify",
      "LLaVA",
      "YOLOv8",
      "Computer Vision",
      "Model Serving",
    ],
  },
  {
    id: "databases",
    title: { en: "Databases", tr: "Veritabanları" },
    items: ["PostgreSQL", "MongoDB", "Redis", "Prisma"],
  },
];
