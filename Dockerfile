# syntax=docker/dockerfile:1
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Lidas no build: NEXT_PUBLIC_* entram no bundle; API_URL e STORAGE_ORIGIN vão para o
# manifesto de rewrites e headers (CSP). Nenhuma delas é segredo.
ARG NEXT_PUBLIC_SITE_URL=https://clinwiseapp.com
ARG NEXT_PUBLIC_FEATURES=nota,banca
ARG API_URL
ARG STORAGE_ORIGIN
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_FEATURES=$NEXT_PUBLIC_FEATURES API_URL=$API_URL STORAGE_ORIGIN=$STORAGE_ORIGIN NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:20-alpine AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup -S nodejs -g 1001 && adduser -S nextjs -u 1001
COPY --from=build /app/public ./public
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
