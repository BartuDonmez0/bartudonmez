# syntax=docker/dockerfile:1
FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
RUN npx prisma generate
EXPOSE 3001
ENV PORT=3001
CMD ["sh", "-c", "npx prisma db push && npx ts-node --transpile-only src/main.ts"]
