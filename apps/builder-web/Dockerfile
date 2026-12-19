FROM node:22-alpine AS base
RUN apk upgrade --no-cache && corepack enable && corepack prepare pnpm@12.18.0 --activate
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/database/package.json ./packages/database/
COPY packages/pi-sdk-extension/package.json ./packages/pi-sdk-extension/
COPY packages/templates-kit/package.json ./packages/templates-kit/
COPY packages/ui-blocks/package.json ./packages/ui-blocks/
COPY apps/builder-web/package.json ./apps/builder-web/
RUN npm_config_fetch_retries=5 \
    npm_config_fetch_retry_mintimeout=20000 \
    npm_config_fetch_retry_maxtimeout=120000 \
    npm_config_network_timeout=300000 \
    pnpm install --frozen-lockfile --filter @jsweb/builder-web...

FROM deps AS builder
COPY packages/ ./packages/
COPY apps/builder-web/ ./apps/builder-web/
RUN pnpm --filter @jsweb/pi-sdk-extension --filter @jsweb/templates-kit --filter @jsweb/ui-blocks build
RUN pnpm --filter @jsweb/builder-web exec next build --webpack

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

COPY --from=builder /app/apps/builder-web/.next/standalone ./
COPY --from=builder /app/apps/builder-web/.next/static ./apps/builder-web/.next/static
COPY --from=builder /app/apps/builder-web/public ./apps/builder-web/public

EXPOSE 3000
CMD ["node", "apps/builder-web/server.js"]