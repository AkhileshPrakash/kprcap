# Stage 1: Build TypeScript backend
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
COPY prisma ./prisma/

RUN npm ci

COPY tsconfig.json ./
COPY src ./src

RUN npm run build

# Stage 2: Runtime image
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000
ENV DATABASE_URL="file:./prisma/dev.db"

COPY package.json package-lock.json ./
COPY prisma ./prisma/

RUN npm ci

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src ./src

EXPOSE 5000

CMD ["sh", "-c", "npx prisma db push && npx tsx src/database/seed.ts && node dist/index.js"]
