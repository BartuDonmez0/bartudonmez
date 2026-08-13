# Bartu Dönmez — Personal Engineering Platform

Portfolio and engineering platform for **bartudonmez.com**.

Focus: Cloud • DevOps • AI • Cybersecurity

## Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Docker / Docker Compose

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production (Docker)

```bash
docker compose up -d --build
```

Service listens on port `3000`. Put Nginx (or another reverse proxy) in front and point DNS to the server.

Deployment flow:

```text
Developer PC → Git → Repository → Deploy → Ubuntu Server → Docker → Portfolio Container → Reverse Proxy → Internet
```

## Content

Editable data lives under `src/data/`:

- `experience.ts`
- `projects.ts`
- `skills.ts`
- `achievements.ts`
- `security.ts`
- `social.ts` (GitHub / LinkedIn / email)

## i18n

EN / TR toggle in the header (`src/lib/i18n`).

## Planned

- `/games` — online multiplayer (NestJS + PostgreSQL + auth)
- `/news` — agent-powered updates
- `/security/[slug]` — writeups

## License

Private / personal project of Bartu Dönmez.
